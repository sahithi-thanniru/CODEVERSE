"use server";

import { revalidatePath } from "next/cache";
import {
  isAvatarUnlockedForUser,
  resolveCharacterAvatar,
} from "@/data/avatars";
import {
  EXPERIENCE_LEVELS,
  ONBOARDING_LANGUAGES,
} from "@/data/onboarding";
import {
  classifyProfileError,
  formatProfileErrorMessage,
} from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import { validateUsername } from "@/lib/validation/auth";
import type { ExperienceLevel } from "@/types/profile";

export interface CompleteOnboardingInput {
  username: string;
  avatar: string;
  preferredLanguages: string[];
  experienceLevel: ExperienceLevel;
}

export type CompleteOnboardingResult =
  | { ok: true }
  | { ok: false; error: string; step?: 1 | 2 | 3 | 4 };

const VALID_LANGUAGES = new Set<string>(
  ONBOARDING_LANGUAGES.map((lang) => lang.id)
);
const VALID_EXPERIENCE = new Set<string>(
  EXPERIENCE_LEVELS.map((tier) => tier.id)
);

/**
 * Validates and persists onboarding choices for the currently authenticated user.
 * Never trusts client-supplied user IDs; always derives identity from `supabase.auth.getUser()`.
 */
export async function completeOnboardingAction(
  input: CompleteOnboardingInput
): Promise<CompleteOnboardingResult> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      error: "Your session has expired. Please log in again to continue.",
    };
  }

  const trimmedUsername = input.username.trim();
  const usernameError = validateUsername(trimmedUsername);
  if (usernameError) {
    return { ok: false, step: 1, error: usernameError };
  }

  const uniqueLanguages = Array.from(
    new Set(
      input.preferredLanguages.filter((lang) => VALID_LANGUAGES.has(lang))
    )
  );
  if (uniqueLanguages.length === 0) {
    return {
      ok: false,
      step: 3,
      error: "Select at least one valid programming language.",
    };
  }

  if (!VALID_EXPERIENCE.has(input.experienceLevel)) {
    return {
      ok: false,
      step: 4,
      error: "Select a valid experience level.",
    };
  }

  // Load existing profile to handle updates without duplicates and enforce coin balance
  const { data: existingProfile, error: fetchError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const fetchErrorStatus = classifyProfileError(fetchError);
  if (fetchErrorStatus) {
    return {
      ok: false,
      error: formatProfileErrorMessage(fetchErrorStatus, fetchError?.message),
    };
  }

  const userCoins = existingProfile?.coins ?? 0;
  const unlockedAvatars = existingProfile?.unlocked_avatars as
    | string[]
    | undefined;
  const chosenAvatar = resolveCharacterAvatar(input.avatar);
  if (!isAvatarUnlockedForUser(chosenAvatar.id, unlockedAvatars, userCoins)) {
    return {
      ok: false,
      step: 2,
      error: `${chosenAvatar.name} requires ${chosenAvatar.costCoins} Coins. Choose an unlocked starter avatar.`,
    };
  }

  // Validate username availability using the database RPC
  const { data: isAvailable, error: rpcError } = await supabase.rpc(
    "check_username_available",
    { target_username: trimmedUsername }
  );

  if (rpcError) {
    return {
      ok: false,
      step: 1,
      error: `Could not verify username availability: ${rpcError.message}`,
    };
  }

  if (isAvailable !== true) {
    return {
      ok: false,
      step: 1,
      error: "That username is already claimed. Please choose another.",
    };
  }

  const fallbackFullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";

  const mutationPayload = {
    username: trimmedUsername,
    avatar: chosenAvatar.id,
    preferred_languages: uniqueLanguages,
    experience_level: input.experienceLevel,
    onboarding_completed: true,
  };

  const { error: saveError } = existingProfile
    ? await supabase
        .from("profiles")
        .update(mutationPayload)
        .eq("id", user.id)
    : await supabase.from("profiles").insert({
        id: user.id,
        full_name: fallbackFullName,
        ...mutationPayload,
      });

  const saveErrorStatus = classifyProfileError(saveError);
  if (saveError) {
    if (saveError.code === "23505") {
      return {
        ok: false,
        step: 1,
        error: "That username was just claimed. Please choose another.",
      };
    }
    return {
      ok: false,
      error: saveErrorStatus
        ? formatProfileErrorMessage(saveErrorStatus, saveError.message)
        : `Could not save your profile: ${saveError.message}`,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/onboarding");
  revalidatePath("/leaderboard");

  return { ok: true };
}
