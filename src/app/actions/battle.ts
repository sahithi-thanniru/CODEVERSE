"use server";

import { revalidatePath } from "next/cache";
import {
  getPublicBattleChallenge,
  getRandomChallengeForDifficulty,
  type BattleDifficulty,
  type BattleLanguage,
} from "@/data/battle/challenges";
import {
  evaluateFinalBattleSubmission,
  runSampleBattleTests,
  type BattleEvaluationReport,
} from "@/lib/battle/safe-battle-evaluator";
import { createClient } from "@/lib/supabase/server";

export interface BattleParticipantState {
  username: string;
  avatar: string;
  battle_rating: number;
  submitted: boolean;
  score: number | null;
  passed_tests: number | null;
  elapsed_seconds: number | null;
}

export interface BattleRoomState {
  id: string;
  room_code: string;
  mode: "quick" | "friend";
  challenge_id: string;
  language: BattleLanguage;
  difficulty: BattleDifficulty;
  time_limit_seconds: number;
  status: "waiting" | "active" | "completed" | "cancelled";
  started_at: string | null;
  is_host: boolean;
  host: BattleParticipantState;
  guest: BattleParticipantState | null;
  winner_role: "host" | "guest" | "draw" | null;
}

export async function runBattleCodeAction(input: {
  challengeId: string;
  language: BattleLanguage;
  code: string;
}): Promise<BattleEvaluationReport> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      isAllPassed: false,
      passedCount: 0,
      totalCount: 0,
      score: 0,
      executionNotice: "Authentication required to run Battle evaluation.",
      results: [],
    };
  }
  return runSampleBattleTests(input.challengeId, input.language, input.code);
}

export async function createFriendBattleAction(input: {
  difficulty: BattleDifficulty;
  language?: BattleLanguage;
}): Promise<{ ok: boolean; room?: BattleRoomState; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const challenge = getRandomChallengeForDifficulty(input.difficulty);
  const chosenLang =
    challenge.supportedLanguages.find((l) => l.language === input.language)
      ?.language ?? challenge.supportedLanguages[0].language;

  const { data: created, error: createErr } = await supabase.rpc(
    "create_battle_room",
    {
      p_mode: "friend",
      p_challenge_id: challenge.id,
      p_language: chosenLang,
      p_difficulty: challenge.difficulty,
      p_time_limit_seconds: challenge.timeLimitSeconds,
    }
  );

  if (createErr || !created) {
    return {
      ok: false,
      error:
        createErr?.message ??
        "Could not create battle room. Ensure migration 005 has been executed.",
    };
  }

  const roomCode = (created as { room_code: string }).room_code;
  const { data: state, error: stateErr } = await supabase.rpc(
    "get_battle_room_state",
    { p_room_code: roomCode }
  );

  if (stateErr || !state) {
    return { ok: false, error: stateErr?.message ?? "Failed to load room." };
  }

  return { ok: true, room: state as BattleRoomState };
}

export async function joinFriendBattleAction(
  roomCode: string
): Promise<{ ok: boolean; room?: BattleRoomState; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const { data, error } = await supabase.rpc("join_battle_room", {
    p_room_code: roomCode.trim().toUpperCase(),
  });

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Unable to join battle room." };
  }

  return { ok: true, room: data as BattleRoomState };
}

export async function pollBattleRoomAction(
  roomCode: string
): Promise<{ ok: boolean; room?: BattleRoomState; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const { data, error } = await supabase.rpc("get_battle_room_state", {
    p_room_code: roomCode.trim().toUpperCase(),
  });

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Unable to read room status." };
  }

  return { ok: true, room: data as BattleRoomState };
}

export async function startQuickMatchmakingAction(input: {
  difficulty: BattleDifficulty;
  language?: BattleLanguage;
}): Promise<{
  ok: boolean;
  matched?: boolean;
  roomCode?: string;
  challengeId?: string;
  language?: BattleLanguage;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const challenge = getRandomChallengeForDifficulty(input.difficulty);
  const chosenLang =
    challenge.supportedLanguages.find((l) => l.language === input.language)
      ?.language ?? challenge.supportedLanguages[0].language;

  const { data, error } = await supabase.rpc("matchmake_quick_battle", {
    p_challenge_id: challenge.id,
    p_language: chosenLang,
    p_difficulty: challenge.difficulty,
    p_time_limit_seconds: challenge.timeLimitSeconds,
  });

  if (error || !data) {
    return {
      ok: false,
      error:
        error?.message ??
        "Matchmaking requires migration 005_coding_battle_and_settings.sql.",
    };
  }

  const row = data as {
    matched: boolean;
    room_code: string;
    challenge_id: string;
    language: BattleLanguage;
  };

  return {
    ok: true,
    matched: row.matched,
    roomCode: row.room_code,
    challengeId: row.challenge_id,
    language: row.language,
  };
}

export async function cancelBattleRoomAction(roomCode: string): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc("cancel_battle_room", { p_room_code: roomCode });
}

export interface SubmitBattleResult {
  ok: boolean;
  evaluation?: BattleEvaluationReport;
  room?: BattleRoomState;
  battleXpAwarded?: number;
  ratingDelta?: number;
  newRating?: number;
  newBattleXp?: number;
  duplicate?: boolean;
  error?: string;
}

export async function submitBattleSolutionAction(input: {
  mode: "quick" | "quick_demo" | "friend" | "practice";
  roomCode?: string | null;
  sessionToken: string;
  challengeId: string;
  language: BattleLanguage;
  code: string;
  elapsedSeconds: number;
}): Promise<SubmitBattleResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const challenge = getPublicBattleChallenge(input.challengeId);
  if (!challenge) return { ok: false, error: "Invalid battle challenge." };

  const safeElapsed = Math.max(
    1,
    Math.min(challenge.timeLimitSeconds, Math.round(input.elapsedSeconds))
  );

  // Server evaluates code against visible + hidden test cases (never trusts client score!)
  const evaluation = evaluateFinalBattleSubmission(
    challenge.id,
    input.language,
    input.code,
    safeElapsed,
    challenge.timeLimitSeconds
  );

  if ((input.mode === "quick" || input.mode === "friend") && input.roomCode) {
    const { data, error } = await supabase.rpc("submit_battle_room_result", {
      p_room_code: input.roomCode,
      p_score: evaluation.score,
      p_passed_tests: evaluation.passedCount,
      p_total_tests: evaluation.totalCount,
      p_elapsed_seconds: safeElapsed,
    });

    if (error || !data) {
      return {
        ok: false,
        evaluation,
        error: error?.message ?? "Failed to submit battle room solution.",
      };
    }

    const row = data as {
      room: BattleRoomState;
      battle_rating: number;
      battle_xp: number;
      settled_now: boolean;
      rating_delta: number;
      xp_earned: number;
    };

    revalidatePath("/battle");
    return {
      ok: true,
      evaluation,
      room: row.room,
      battleXpAwarded: row.xp_earned,
      ratingDelta: row.rating_delta,
      newRating: row.battle_rating,
      newBattleXp: row.battle_xp,
      duplicate: !row.settled_now && row.room.status === "completed",
    };
  }

  // Solo Practice or clearly labelled Quick Practice Benchmark (Demo Mode)
  const opponentLabel =
    input.mode === "quick_demo"
      ? "Practice Benchmark (Demo — No Real Opponent)"
      : "Timed Practice Solo";

  const { data, error } = await supabase.rpc("record_solo_battle_result", {
    p_session_token: input.sessionToken,
    p_mode: input.mode,
    p_challenge_id: challenge.id,
    p_language: input.language,
    p_opponent_label: opponentLabel,
    p_user_score: evaluation.score,
    p_passed_tests: evaluation.passedCount,
    p_total_tests: evaluation.totalCount,
    p_elapsed_seconds: safeElapsed,
  });

  if (error || !data) {
    return {
      ok: false,
      evaluation,
      error: error?.message ?? "Failed to save battle score.",
    };
  }

  const row = data as {
    duplicate: boolean;
    battle_xp_awarded: number;
    rating_delta: number;
    battle_rating: number;
    total_battle_xp: number;
  };

  revalidatePath("/battle");
  return {
    ok: true,
    evaluation,
    battleXpAwarded: row.battle_xp_awarded,
    ratingDelta: row.rating_delta,
    newRating: row.battle_rating,
    newBattleXp: row.total_battle_xp,
    duplicate: row.duplicate,
  };
}
