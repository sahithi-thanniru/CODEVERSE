import { io } from "next/cache";
import { classifyProfileError } from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/types/profile";
import type {
  TopicTelemetryRow,
  UserLevelProgress,
  UserWorldState,
} from "@/types/worlds";

export interface WorldsUserContext {
  isAuthenticated: boolean;
  userId: string | null;
  email: string | null;
  profile: UserProfile | null;
  progressRows: UserLevelProgress[];
  worldStates: UserWorldState[];
  telemetryRows: TopicTelemetryRow[];
  progressTableReady: boolean;
  curriculumMigrationReady: boolean;
}

/**
 * Loads the current player's profile, `world_progress`, `user_world_states`,
 * and `learning_telemetry` rows for World Explorer, World Map, Placement, and
 * Mission views. Safe for both signed-in players and guest previews.
 */
export async function getWorldsUserContext(): Promise<WorldsUserContext> {
  await io();

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      isAuthenticated: false,
      userId: null,
      email: null,
      profile: null,
      progressRows: [],
      worldStates: [],
      telemetryRows: [],
      progressTableReady: true,
      curriculumMigrationReady: true,
    };
  }

  const [
    { data: profileData },
    { data: progressData, error: progressError },
    { data: statesData, error: statesError },
    { data: telemetryData, error: telemetryError },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("world_progress")
      .select(
        "world_slug, level_number, stars_earned, xp_earned, boss_defeated, completed_at"
      )
      .eq("user_id", user.id),
    supabase
      .from("user_world_states")
      .select(
        "world_slug, unlocked_up_to_level, placement_stage, unlocked_badges, weak_topics"
      )
      .eq("user_id", user.id),
    supabase
      .from("learning_telemetry")
      .select(
        "world_slug, topic, attempts, correct_count, hints_used, total_time_ms, consecutive_misses, recent_outcomes, last_practiced_at"
      )
      .eq("user_id", user.id),
  ]);

  let resolvedTelemetryData = telemetryData;
  let resolvedTelemetryError = telemetryError;
  if (
    telemetryError &&
    (telemetryError.code === "42703" ||
      telemetryError.message.toLowerCase().includes("column"))
  ) {
    const fallbackRes = await supabase
      .from("learning_telemetry")
      .select("world_slug, topic, attempts, correct_count, hints_used")
      .eq("user_id", user.id);
    resolvedTelemetryData = fallbackRes.data as typeof telemetryData;
    resolvedTelemetryError = fallbackRes.error;
  }

  const progressErrStatus = classifyProfileError(progressError);
  const statesErrStatus = classifyProfileError(statesError);
  const telemetryErrStatus = classifyProfileError(resolvedTelemetryError);

  return {
    isAuthenticated: true,
    userId: user.id,
    email: user.email ?? null,
    profile: (profileData as UserProfile | null) ?? null,
    progressRows: progressError
      ? []
      : ((progressData as UserLevelProgress[] | null) ?? []),
    worldStates: statesError
      ? []
      : ((statesData as UserWorldState[] | null) ?? []),
    telemetryRows: resolvedTelemetryError
      ? []
      : ((resolvedTelemetryData as TopicTelemetryRow[] | null) ?? []),
    progressTableReady: progressErrStatus !== "table_missing",
    curriculumMigrationReady:
      statesErrStatus !== "table_missing" &&
      telemetryErrStatus !== "table_missing",
  };
}
