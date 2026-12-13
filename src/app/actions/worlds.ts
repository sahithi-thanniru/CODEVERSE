"use server";

import { revalidatePath } from "next/cache";
import {
  resolveEvolutionStage,
  type EvolutionStageId,
} from "@/data/evolution";
import {
  DIFFICULTY_STAGES_ORDER,
  getLevelFromWorld,
  getStartingLevelForExperience,
  getWorldBySlug,
} from "@/data/worlds";
import {
  evaluateMissionSubmission,
  type MissionSubmissionPayload,
} from "@/lib/missions/safe-evaluator";
import { classifyProfileError } from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import type {
  AssessmentType,
  DifficultyStage,
  WorldSlug,
} from "@/types/worlds";

export interface CompleteLevelInput {
  worldSlug: WorldSlug;
  levelNumber: number;
  submissions: Record<string, MissionSubmissionPayload>;
}

export interface CompleteLevelResult {
  ok: boolean;
  persisted: boolean;
  alreadyCompleted: boolean;
  guestMode?: boolean;
  migrationPending?: boolean;
  xpAwarded: number;
  coinsAwarded: number;
  bonusCoins?: number;
  starsAwarded: number;
  assessmentType?: AssessmentType;
  milestoneBadge?: string | null;
  stageUnlocked?: DifficultyStage | null;
  unlockedUpToLevel?: number;
  newTotalXp?: number;
  newTotalCoins?: number;
  newCurrentLevel?: number;
  completedLevelsCount?: number;
  evolutionUnlocked?: {
    previousStageId: EvolutionStageId;
    newStageId: EvolutionStageId;
    completedLevelsCount: number;
  } | null;
  error?: string;
}

interface RpcRewardRow {
  already_completed: boolean;
  xp_awarded: number;
  coins_awarded: number;
  bonus_coins?: number;
  stars_awarded: number;
  assessment_type?: AssessmentType;
  milestone_badge?: string | null;
  stage_unlocked?: DifficultyStage | null;
  unlocked_up_to_level?: number;
  total_xp: number;
  total_coins: number;
  current_level: number;
}

/**
 * Server-side level completion handler:
 * 1. Validates every mission and boss submission on the server.
 * 2. Authenticates the caller via `supabase.auth.getUser()`.
 * 3. Delegates atomic reward calculation, anti-duplicate protection, bonus
 *    stage-boss rewards, and progress recording to `complete_world_level`.
 */
export async function completeLevelAction(
  input: CompleteLevelInput
): Promise<CompleteLevelResult> {
  const world = getWorldBySlug(input.worldSlug);
  const level = world ? getLevelFromWorld(world, input.levelNumber) : null;

  if (!world || !level) {
    return {
      ok: false,
      persisted: false,
      alreadyCompleted: false,
      xpAwarded: 0,
      coinsAwarded: 0,
      starsAwarded: 0,
      error: "Invalid world or level requested.",
    };
  }

  // Server-side verification of every mission + final Boss / Chapter Test in the level
  const submissions = input.submissions ?? {};
  for (const mission of level.missions) {
    const payload = submissions[mission.id];
    if (!payload) {
      return {
        ok: false,
        persisted: false,
        alreadyCompleted: false,
        xpAwarded: 0,
        coinsAwarded: 0,
        starsAwarded: 0,
        error:
          "All missions and the boss challenge must be completed before claiming rewards.",
      };
    }

    const evaluation = evaluateMissionSubmission(mission, payload);
    if (!evaluation.isCorrect) {
      return {
        ok: false,
        persisted: false,
        alreadyCompleted: false,
        xpAwarded: 0,
        coinsAwarded: 0,
        starsAwarded: 0,
        error: `Mission verification failed for "${mission.title}".`,
      };
    }
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: true,
      persisted: false,
      alreadyCompleted: false,
      guestMode: true,
      xpAwarded: level.xpReward,
      coinsAwarded: level.coinReward,
      bonusCoins: 0,
      starsAwarded: 3,
      assessmentType: level.assessmentType ?? "level",
      milestoneBadge: level.milestoneBadge ?? null,
    };
  }

    const { data, error: rpcError } = await supabase.rpc(
    "complete_world_level",
    {
      p_world_slug: world.slug,
      p_level_number: level.levelNumber,
    }
  );

  if (rpcError) {
    const errMessage = rpcError.message.toLowerCase();
    if (
      rpcError.code === "42883" ||
      classifyProfileError(rpcError) === "table_missing" ||
      errMessage.includes("could not find the function") ||
      errMessage.includes("invalid level number") ||
      errMessage.includes("invalid coding world slug")
    ) {
      return {
        ok: true,
        persisted: false,
        alreadyCompleted: false,
        migrationPending: true,
        xpAwarded: level.xpReward,
        coinsAwarded: level.coinReward,
        bonusCoins: 0,
        starsAwarded: 3,
        assessmentType: level.assessmentType ?? "level",
        milestoneBadge: level.milestoneBadge ?? null,
      };
    }

    return {
      ok: false,
      persisted: false,
      alreadyCompleted: false,
      xpAwarded: 0,
      coinsAwarded: 0,
      starsAwarded: 0,
      error: rpcError.message,
    };
  }

  const row = (Array.isArray(data) ? data[0] : data) as
    | RpcRewardRow
    | undefined;

  if (!row) {
    return {
      ok: false,
      persisted: false,
      alreadyCompleted: false,
      xpAwarded: 0,
      coinsAwarded: 0,
      starsAwarded: 0,
      error: "Unexpected empty response from reward processor.",
    };
  }

  let evolutionUnlocked: CompleteLevelResult["evolutionUnlocked"] = null;
  let completedLevelsCount: number | undefined;

  if (!row.already_completed) {
    const { count } = await supabase
      .from("world_progress")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id);

    if (typeof count === "number") {
      completedLevelsCount = count;
      const prevStage = resolveEvolutionStage(Math.max(0, count - 1));
      const nextStage = resolveEvolutionStage(count);
      if (nextStage.stageNumber > prevStage.stageNumber) {
        evolutionUnlocked = {
          previousStageId: prevStage.id,
          newStageId: nextStage.id,
          completedLevelsCount: count,
        };
      }
    }
  }

  revalidatePath("/worlds");
  revalidatePath(`/worlds/${world.slug}`);
  revalidatePath("/dashboard");
  revalidatePath("/leaderboard");
  revalidatePath("/settings");
  revalidatePath("/battle");
  revalidatePath("/ai-tutor");

  return {
    ok: true,
    persisted: true,
    alreadyCompleted: row.already_completed,
    xpAwarded: row.xp_awarded,
    coinsAwarded: row.coins_awarded,
    bonusCoins: row.bonus_coins ?? 0,
    starsAwarded: row.stars_awarded,
    assessmentType: row.assessment_type ?? level.assessmentType ?? "level",
    milestoneBadge: row.milestone_badge ?? null,
    stageUnlocked: row.stage_unlocked ?? null,
    unlockedUpToLevel: row.unlocked_up_to_level,
    newTotalXp: row.total_xp,
    newTotalCoins: row.total_coins,
    newCurrentLevel: row.current_level,
    completedLevelsCount,
    evolutionUnlocked,
  };
}

export interface SubmitPlacementInput {
  worldSlug: WorldSlug;
  answers: Record<string, number>;
}

export interface SubmitPlacementResult {
  ok: boolean;
  persisted: boolean;
  guestMode?: boolean;
  migrationPending?: boolean;
  placedStage: DifficultyStage;
  unlockedUpToLevel: number;
  correctCount: number;
  totalQuestions: number;
  questionBreakdown: {
    id: string;
    targetStage: DifficultyStage;
    isCorrect: boolean;
    explanation: string;
  }[];
  error?: string;
}

/**
 * Evaluates a world's placement quiz on the server and unlocks the player's
 * earned starting stage in `user_world_states` while preserving access to all
 * earlier lessons for review.
 */
export async function submitPlacementAction(
  input: SubmitPlacementInput
): Promise<SubmitPlacementResult> {
  const world = getWorldBySlug(input.worldSlug);
  const questions = world?.placementQuestions ?? [];

  if (!world || questions.length === 0) {
    return {
      ok: false,
      persisted: false,
      placedStage: "Beginner",
      unlockedUpToLevel: 1,
      correctCount: 0,
      totalQuestions: 0,
      questionBreakdown: [],
      error: "Placement test is not available for this coding world.",
    };
  }

  const questionBreakdown = questions.map((q) => {
    const selected = input.answers?.[q.id];
    const isCorrect = selected === q.correctIndex;
    return {
      id: q.id,
      targetStage: q.targetStage,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const correctCount = questionBreakdown.filter((r) => r.isCorrect).length;

  // Determine highest continuous stage passed cleanly
  let placedStage: DifficultyStage = "Beginner";
  for (const stage of DIFFICULTY_STAGES_ORDER) {
    if (stage === "Beginner") continue;
    const stageQuestions = questionBreakdown.filter(
      (q) => q.targetStage === stage
    );
    if (stageQuestions.length === 0) {
      // Only promote if prior stages passed and overall score threshold is met
      const stageIdx = DIFFICULTY_STAGES_ORDER.indexOf(stage);
      const minCorrectNeeded = Math.min(questions.length, stageIdx);
      if (correctCount >= minCorrectNeeded) {
        placedStage = stage;
      } else {
        break;
      }
      continue;
    }

    const passedStage = stageQuestions.every((q) => q.isCorrect);
    if (passedStage) {
      placedStage = stage;
    } else {
      break;
    }
  }

  const unlockLevel = getStartingLevelForExperience(
    placedStage === "Intermediate"
      ? "Intermediate"
      : placedStage === "Advanced"
        ? "Advanced"
        : "Beginner"
  );

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: true,
      persisted: false,
      guestMode: true,
      placedStage,
      unlockedUpToLevel: unlockLevel,
      correctCount,
      totalQuestions: questions.length,
      questionBreakdown,
    };
  }

  const { data, error: rpcError } = await supabase.rpc(
    "submit_placement_result",
    {
      p_world_slug: world.slug,
      p_target_stage: placedStage,
    }
  );

  if (rpcError) {
    const errMessage = rpcError.message.toLowerCase();
    if (
      rpcError.code === "42883" ||
      classifyProfileError(rpcError) === "table_missing" ||
      errMessage.includes("could not find the function")
    ) {
      return {
        ok: true,
        persisted: false,
        migrationPending: true,
        placedStage,
        unlockedUpToLevel: unlockLevel,
        correctCount,
        totalQuestions: questions.length,
        questionBreakdown,
      };
    }

    return {
      ok: false,
      persisted: false,
      placedStage: "Beginner",
      unlockedUpToLevel: 1,
      correctCount,
      totalQuestions: questions.length,
      questionBreakdown,
      error: rpcError.message,
    };
  }

  const row = (Array.isArray(data) ? data[0] : data) as
    | { unlocked_up_to_level?: number; placement_stage?: DifficultyStage }
    | undefined;

  revalidatePath(`/worlds/${world.slug}`);
  revalidatePath(`/worlds/${world.slug}/placement`);

  return {
    ok: true,
    persisted: true,
    placedStage: row?.placement_stage ?? placedStage,
    unlockedUpToLevel: row?.unlocked_up_to_level ?? unlockLevel,
    correctCount,
    totalQuestions: questions.length,
    questionBreakdown,
  };
}

/**
 * Records topic mastery telemetry & granular attempt event signals for the AI
 * Learning Intelligence Engine when a user submits a mission answer.
 * Supports both migration 007 (9-arg RPC) and legacy 004 (4-arg RPC) seamlessly.
 */
export async function recordMissionTelemetryAction(input: {
  worldSlug: WorldSlug;
  topic: string;
  isCorrect: boolean;
  hintsUsed?: number;
  durationMs?: number;
  levelNumber?: number;
  missionId?: string;
  questionType?: string;
  attemptNumber?: number;
}): Promise<{ ok: boolean; weakTopics?: string[] }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !input.topic.trim()) {
    return { ok: false };
  }

  const safeHints = Math.max(0, Math.min(3, Math.floor(input.hintsUsed ?? 0)));
  const safeDurationMs = Math.max(
    0,
    Math.min(1800000, Math.floor(input.durationMs ?? 0))
  );
  const safeAttemptNumber = Math.max(
    1,
    Math.min(100, Math.floor(input.attemptNumber ?? 1))
  );

  let { data, error } = await supabase.rpc("record_learning_telemetry", {
    p_world_slug: input.worldSlug,
    p_topic: input.topic.trim(),
    p_is_correct: input.isCorrect,
    p_hints_used: safeHints,
    p_duration_ms: safeDurationMs,
    p_level_number:
      typeof input.levelNumber === "number" ? input.levelNumber : null,
    p_mission_id: input.missionId?.slice(0, 120) ?? null,
    p_question_type: input.questionType ?? null,
    p_attempt_number: safeAttemptNumber,
  });

  // Backward-compatible fallback if migration 007 hasn't been executed in Supabase yet
  if (
    error &&
    (error.code === "PGRST202" ||
      error.code === "42883" ||
      error.message.toLowerCase().includes("could not find the function"))
  ) {
    const legacy = await supabase.rpc("record_learning_telemetry", {
      p_world_slug: input.worldSlug,
      p_topic: input.topic.trim(),
      p_is_correct: input.isCorrect,
      p_hints_used: safeHints,
    });
    data = legacy.data;
    error = legacy.error;
  }

  if (error) {
    return { ok: false };
  }

  const row = (Array.isArray(data) ? data[0] : data) as
    | { weak_topics?: string[] }
    | undefined;

  return {
    ok: true,
    weakTopics: row?.weak_topics ?? [],
  };
}
