import { io } from "next/cache";
import { redirect } from "next/navigation";
import {
  classifyProfileError,
  formatProfileErrorMessage,
  type ProfileLookupStatus,
} from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/types/profile";

export interface CompletedLevelRowSummary {
  world_slug: string;
  level_number: number;
  completed_at: string;
}

export interface AuthenticatedContext {
  userId: string;
  email: string;
  fullNameFromMeta: string;
  usernameFromMeta: string | null;
  profile: UserProfile | null;
  profileStatus: ProfileLookupStatus;
  profileErrorMessage: string | null;
  completedLevelsCount: number;
  completedProgressRows: CompletedLevelRowSummary[];
}

export interface OptionalNavbarUser {
  isAuthenticated: boolean;
  profile: {
    username: string | null;
    avatar: string | null;
    xp: number;
    coins: number;
    onboarding_completed: boolean;
    completed_levels?: number;
  } | null;
}

/**
 * Lightweight optional session reader for public pages (`/` landing page, leaderboard).
 * Never redirects and never clears cookies if anonymous.
 */
export async function getOptionalNavbarUser(): Promise<OptionalNavbarUser> {
  await io();

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { isAuthenticated: false, profile: null };
  }

  const [{ data: profile }, { count: completedCount }] = await Promise.all([
    supabase
      .from("profiles")
      .select("username, avatar, xp, coins, onboarding_completed")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("world_progress")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
  ]);

  return {
    isAuthenticated: true,
    profile: profile
      ? {
          username: profile.username ?? null,
          avatar: profile.avatar ?? null,
          xp: profile.xp ?? 0,
          coins: profile.coins ?? 0,
          onboarding_completed: Boolean(profile.onboarding_completed),
          completed_levels: completedCount ?? 0,
        }
      : null,
  };
}

/**
 * Fetches the verified Supabase user and their `profiles` row.
 * Redirects unauthenticated visitors to `/login`.
 */
export async function getAuthenticatedContext(
  loginRedirectNext?: string
): Promise<AuthenticatedContext> {
  // Exclude request-time auth checks from Partial Prefetching runtime prerenders:
  // `@supabase/auth-js` reads `Date.now()` synchronously after `await cookies()`.
  await io();

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    const target = loginRedirectNext
      ? `/login?next=${encodeURIComponent(loginRedirectNext)}`
      : "/login";
    redirect(target);
  }

  const fullNameFromMeta =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  const usernameFromMeta =
    typeof user.user_metadata?.username === "string" &&
    user.user_metadata.username.trim().length > 0
      ? user.user_metadata.username.trim()
      : null;

  const [
    { data: profile, error: profileError },
    { data: progressRows, error: progressError },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("world_progress")
      .select("world_slug, level_number, completed_at")
      .eq("user_id", user.id)
      .order("completed_at", { ascending: true }),
  ]);

  const safeProgressRows = progressError
    ? []
    : ((progressRows as CompletedLevelRowSummary[] | null) ?? []);

  const errorStatus = classifyProfileError(profileError);
  if (errorStatus) {
    return {
      userId: user.id,
      email: user.email ?? "",
      fullNameFromMeta,
      usernameFromMeta,
      profile: null,
      profileStatus: errorStatus,
      profileErrorMessage: formatProfileErrorMessage(
        errorStatus,
        profileError?.message
      ),
      completedLevelsCount: safeProgressRows.length,
      completedProgressRows: safeProgressRows,
    };
  }

  if (!profile) {
    return {
      userId: user.id,
      email: user.email ?? "",
      fullNameFromMeta,
      usernameFromMeta,
      profile: null,
      profileStatus: "missing",
      profileErrorMessage: null,
      completedLevelsCount: safeProgressRows.length,
      completedProgressRows: safeProgressRows,
    };
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    fullNameFromMeta,
    usernameFromMeta,
    profile: profile as UserProfile,
    profileStatus: "found",
    profileErrorMessage: null,
    completedLevelsCount: safeProgressRows.length,
    completedProgressRows: safeProgressRows,
  };
}
