import { io } from "next/cache";
import {
  buildStudentLearningProfile,
  type StudentLearningProfile,
} from "@/lib/ai/learning-profile";
import { classifyProfileError } from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import type { ExperienceLevel, UserProfile } from "@/types/profile";
import type { LearningDifficultyPreference } from "@/types/settings";
import type {
  LearningAttemptEventRow,
  TopicTelemetryRow,
  UserLevelProgress,
  UserWorldState,
} from "@/types/worlds";

export interface LearningIntelligenceContext {
  isAuthenticated: boolean;
  userId: string | null;
  learningProfile: StudentLearningProfile | null;
  schemaStatus: {
    telemetryTableReady: boolean;
    attemptEventsReady: boolean;
    migration007Pending: boolean;
  };
}

function isMissingColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message ?? "").toLowerCase();
  return err.code === "42703" || msg.includes("column") && msg.includes("does not exist");
}

export interface PrefetchedLearningInputs {
  userId?: string;
  profile?: UserProfile | null;
  progressRows?: UserLevelProgress[];
  worldStates?: UserWorldState[];
  telemetryRows?: TopicTelemetryRow[];
}

/**
 * Fetches all verified server-side learning signals for the authenticated user
 * across profiles, world_progress, user_world_states, learning_telemetry,
 * learning_attempt_events (if migration 007 is applied), user_settings, and battle_stats,
 * then builds their structured StudentLearningProfile.
 *
 * Accepts optional pre-fetched rows from `getWorldsUserContext` / `getAuthenticatedContext`
 * to avoid duplicate Supabase round-trips per page request.
 */
export async function getAuthenticatedLearningIntelligence(
  prefetched?: PrefetchedLearningInputs
): Promise<LearningIntelligenceContext> {
  await io();

  const supabase = await createClient();
  let resolvedUserId = prefetched?.userId ?? null;

  if (!resolvedUserId) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return {
        isAuthenticated: false,
        userId: null,
        learningProfile: null,
        schemaStatus: {
          telemetryTableReady: true,
          attemptEventsReady: true,
          migration007Pending: false,
        },
      };
    }
    resolvedUserId = user.id;
  }

  const [
    profileRes,
    progressRes,
    statesRes,
    telemetryExtendedRes,
    attemptEventsRes,
    { data: settingsData },
    { data: battleStatsData },
  ] = await Promise.all([
    prefetched?.profile !== undefined
      ? Promise.resolve({ data: prefetched.profile })
      : supabase
          .from("profiles")
          .select("*")
          .eq("id", resolvedUserId)
          .maybeSingle(),
    prefetched?.progressRows !== undefined
      ? Promise.resolve({ data: prefetched.progressRows })
      : supabase
          .from("world_progress")
          .select(
            "world_slug, level_number, stars_earned, xp_earned, boss_defeated, assessment_type, bonus_coins, completed_at"
          )
          .eq("user_id", resolvedUserId)
          .order("completed_at", { ascending: true }),
    prefetched?.worldStates !== undefined
      ? Promise.resolve({ data: prefetched.worldStates })
      : supabase
          .from("user_world_states")
          .select(
            "world_slug, unlocked_up_to_level, placement_stage, unlocked_badges, weak_topics"
          )
          .eq("user_id", resolvedUserId),
    prefetched?.telemetryRows !== undefined
      ? Promise.resolve({ data: prefetched.telemetryRows, error: null })
      : supabase
          .from("learning_telemetry")
          .select(
            "world_slug, topic, attempts, correct_count, hints_used, total_time_ms, consecutive_misses, recent_outcomes, last_practiced_at"
          )
          .eq("user_id", resolvedUserId),
    supabase
      .from("learning_attempt_events")
      .select(
        "id, world_slug, level_number, mission_id, question_type, topic, is_correct, attempt_number, hints_used, duration_ms, created_at"
      )
      .eq("user_id", resolvedUserId)
      .order("created_at", { ascending: false })
      .limit(250),
    supabase
      .from("user_settings")
      .select("learning_difficulty, daily_goal_minutes")
      .eq("user_id", resolvedUserId)
      .maybeSingle(),
    supabase
      .from("battle_stats")
      .select("battle_rating, battles_played, wins, current_win_streak")
      .eq("user_id", resolvedUserId)
      .maybeSingle(),
  ]);

  const profileData = profileRes.data;
  const progressData = progressRes.data;
  const statesData = statesRes.data;

  let telemetryRows: TopicTelemetryRow[] = [];
  let telemetryTableReady = true;
  let migration007Pending = false;

  if (!telemetryExtendedRes.error) {
    telemetryRows =
      (telemetryExtendedRes.data as TopicTelemetryRow[] | null) ?? [];
  } else if (isMissingColumnError(telemetryExtendedRes.error)) {
    migration007Pending = true;
    // Migration 007 columns not present yet; fall back cleanly to 004 base columns
    const { data: baseTelemetry, error: baseTelErr } = await supabase
      .from("learning_telemetry")
      .select("world_slug, topic, attempts, correct_count, hints_used, last_practiced_at")
      .eq("user_id", resolvedUserId);

    if (baseTelErr && classifyProfileError(baseTelErr) === "table_missing") {
      telemetryTableReady = false;
    } else if (!baseTelErr) {
      telemetryRows = (baseTelemetry as TopicTelemetryRow[] | null) ?? [];
    }
  } else if (classifyProfileError(telemetryExtendedRes.error) === "table_missing") {
    telemetryTableReady = false;
  }

  let attemptEvents: LearningAttemptEventRow[] = [];
  let attemptEventsReady = true;
  if (!attemptEventsRes.error) {
    attemptEvents =
      (attemptEventsRes.data as LearningAttemptEventRow[] | null) ?? [];
  } else if (
    classifyProfileError(attemptEventsRes.error) === "table_missing" ||
    isMissingColumnError(attemptEventsRes.error)
  ) {
    attemptEventsReady = false;
    migration007Pending = true;
  }

  const profileRow = (profileData as UserProfile | null) ?? null;
  const experienceLevel: ExperienceLevel =
    profileRow?.experience_level ?? "Beginner";

  const learningProfile = buildStudentLearningProfile({
    userId: resolvedUserId,
    experienceLevel,
    preferredLanguages: profileRow?.preferred_languages ?? [],
    totalXp: profileRow?.xp ?? 0,
    totalStars: profileRow?.stars ?? 0,
    telemetryRows,
    attemptEvents,
    progressRows: (progressData as UserLevelProgress[] | null) ?? [],
    worldStates: (statesData as UserWorldState[] | null) ?? [],
    learningDifficultyPreference:
      (settingsData?.learning_difficulty as LearningDifficultyPreference | undefined) ??
      "Adaptive",
    dailyGoalMinutes: settingsData?.daily_goal_minutes ?? 20,
    battleStats: battleStatsData ?? null,
    nowIso: new Date().toISOString(),
  });

  return {
    isAuthenticated: true,
    userId: resolvedUserId,
    learningProfile,
    schemaStatus: {
      telemetryTableReady,
      attemptEventsReady,
      migration007Pending,
    },
  };
}
