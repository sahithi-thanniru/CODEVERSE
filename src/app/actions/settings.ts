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
import {
  validateFullName,
  validateUsername,
} from "@/lib/validation/auth";
import type { ExperienceLevel } from "@/types/profile";
import type { UserSettings } from "@/types/settings";

export interface SaveSettingsInput {
  fullName: string;
  username: string;
  avatar: string;
  preferredLanguages: string[];
  experienceLevel: ExperienceLevel;
  settings: UserSettings;
}

export type SaveSettingsResult =
  | { ok: true; message: string }
  | { ok: false; error: string; migrationPending?: boolean };

const VALID_LANGUAGES = new Set<string>(
  ONBOARDING_LANGUAGES.map((l) => l.id)
);
const VALID_EXPERIENCE = new Set<string>(
  EXPERIENCE_LEVELS.map((e) => e.id)
);
const VALID_DIFFICULTY = new Set([
  "Adaptive",
  "Beginner",
  "Intermediate",
  "Advanced",
]);
const VALID_GOALS = new Set([10, 20, 30, 45, 60]);
const VALID_THEMES = new Set([
  "cyber-navy",
  "midnight-purple",
  "matrix-cyan",
  "high-contrast",
]);
const VALID_MODES = new Set(["dark", "light", "system"]);

export async function saveUserSettingsAction(
  input: SaveSettingsInput
): Promise<SaveSettingsResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      error: "Session expired. Please sign in again to save settings.",
    };
  }

  const nameError = validateFullName(input.fullName);
  if (nameError) return { ok: false, error: nameError };

  const trimmedUsername = input.username.trim();
  const usernameError = validateUsername(trimmedUsername);
  if (usernameError) return { ok: false, error: usernameError };

  const uniqueLanguages = Array.from(
    new Set(input.preferredLanguages.filter((l) => VALID_LANGUAGES.has(l)))
  );
  if (uniqueLanguages.length === 0) {
    return {
      ok: false,
      error: "Select at least one preferred programming language.",
    };
  }

  if (!VALID_EXPERIENCE.has(input.experienceLevel)) {
    return { ok: false, error: "Select a valid experience level." };
  }

  const { data: existingProfile, error: fetchError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const fetchErrStatus = classifyProfileError(fetchError);
  if (fetchErrStatus) {
    return {
      ok: false,
      error: formatProfileErrorMessage(fetchErrStatus, fetchError?.message),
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
      error: `Unlock ${chosenAvatar.name} (${chosenAvatar.costCoins} Coins) in Character Collection before equipping.`,
    };
  }

  // Only re-check username uniqueness if changed
  if (
    !existingProfile?.username ||
    existingProfile.username.toLowerCase() !== trimmedUsername.toLowerCase()
  ) {
    const { data: available, error: rpcError } = await supabase.rpc(
      "check_username_available",
      { target_username: trimmedUsername }
    );
    if (rpcError) {
      return {
        ok: false,
        error: `Could not verify username availability: ${rpcError.message}`,
      };
    }
    if (available !== true) {
      return {
        ok: false,
        error: "That username is already claimed by another player.",
      };
    }
  }

  const s = input.settings;
  if (
    !VALID_DIFFICULTY.has(s.learning_difficulty) ||
    !VALID_GOALS.has(s.daily_goal_minutes) ||
    !VALID_THEMES.has(s.editor_theme) ||
    !VALID_MODES.has(s.appearance_mode)
  ) {
    return { ok: false, error: "Invalid preference values submitted." };
  }

  const safeVolume = Math.max(0, Math.min(100, Math.round(s.sound_volume)));

  const { error: profileSaveError } = await supabase
    .from("profiles")
    .update({
      full_name: input.fullName.trim(),
      username: trimmedUsername,
      avatar: chosenAvatar.id,
      preferred_languages: uniqueLanguages,
      experience_level: input.experienceLevel,
    })
    .eq("id", user.id);

  if (profileSaveError) {
    if (profileSaveError.code === "23505") {
      return {
        ok: false,
        error: "That username was just claimed. Please choose another.",
      };
    }
    return {
      ok: false,
      error: `Failed to save profile details: ${profileSaveError.message}`,
    };
  }

  const { error: settingsError } = await supabase.from("user_settings").upsert(
    {
      user_id: user.id,
      learning_difficulty: s.learning_difficulty,
      daily_goal_minutes: s.daily_goal_minutes,
      editor_theme: s.editor_theme,
      appearance_mode: s.appearance_mode,
      animations_enabled: Boolean(s.animations_enabled),
      reduced_motion: Boolean(s.reduced_motion),
      master_sound: Boolean(s.master_sound),
      reward_sound: Boolean(s.reward_sound),
      battle_sound: Boolean(s.battle_sound),
      sound_volume: safeVolume,
      notify_achievements: Boolean(s.notify_achievements),
      notify_battle_invites: Boolean(s.notify_battle_invites),
      notify_learning_reminders: Boolean(s.notify_learning_reminders),
      notify_level_completions: Boolean(s.notify_level_completions),
    },
    { onConflict: "user_id" }
  );

  if (settingsError) {
    if (classifyProfileError(settingsError) === "table_missing") {
      return {
        ok: false,
        migrationPending: true,
        error:
          "Profile updated, but user_settings table was not found. Run supabase/migrations/005_coding_battle_and_settings.sql in Supabase SQL Editor.",
      };
    }
    return {
      ok: false,
      error: `Could not persist settings: ${settingsError.message}`,
    };
  }

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/worlds");
  revalidatePath("/leaderboard");
  revalidatePath("/battle");
  revalidatePath("/ai-tutor");

  return {
    ok: true,
    message: "Settings and profile preferences saved to Supabase.",
  };
}

export async function deleteAccountAction(
  confirmation: string
): Promise<{ ok: boolean; error?: string }> {
  if (confirmation.trim() !== "DELETE") {
    return { ok: false, error: 'Type "DELETE" exactly to confirm deletion.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Authentication required." };
  }

  const { error: rpcError } = await supabase.rpc("delete_my_account");
  if (rpcError) {
    return {
      ok: false,
      error: `Account deletion requires migration 005 (delete_my_account): ${rpcError.message}`,
    };
  }

  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function unlockCharacterAvatarAction(avatarId: string): Promise<{
  ok: boolean;
  avatar?: string;
  unlockedAvatars?: string[];
  remainingCoins?: number;
  costPaid?: number;
  alreadyUnlocked?: boolean;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sign in required to unlock characters." };
  }

  const canonical = resolveCharacterAvatar(avatarId);
  const { data, error } = await supabase.rpc("unlock_character_avatar", {
    p_avatar_id: canonical.id,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (error.code === "42883" || msg.includes("could not find the function")) {
      return {
        ok: false,
        error:
          "Run supabase/migrations/006_avatar_unlock_system.sql in Supabase SQL Editor to enable coin-based character unlocking.",
      };
    }
    return { ok: false, error: error.message };
  }

  const row = data as {
    avatar: string;
    unlocked_avatars: string[];
    remaining_coins: number;
    cost_paid: number;
    already_unlocked: boolean;
  };

  revalidatePath("/", "layout");
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/leaderboard");
  revalidatePath("/battle");
  revalidatePath("/worlds");
  revalidatePath("/ai-tutor");

  return {
    ok: true,
    avatar: row.avatar,
    unlockedAvatars: row.unlocked_avatars,
    remainingCoins: row.remaining_coins,
    costPaid: row.cost_paid,
    alreadyUnlocked: row.already_unlocked,
  };
}

export async function equipCharacterAvatarAction(avatarId: string): Promise<{
  ok: boolean;
  avatar?: string;
  unlockedAvatars?: string[];
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sign in required to equip characters." };
  }

  const canonical = resolveCharacterAvatar(avatarId);
  const { data, error } = await supabase.rpc("equip_character_avatar", {
    p_avatar_id: canonical.id,
  });

  if (error) {
    // Fallback if migration 006 has not been executed yet (for free/legacy starters)
    const msg = error.message.toLowerCase();
    if (error.code === "42883" || msg.includes("could not find the function")) {
      if (canonical.costCoins > 0) {
        return {
          ok: false,
          error:
            "Run supabase/migrations/006_avatar_unlock_system.sql in Supabase SQL Editor to unlock and equip paid characters.",
        };
      }
      const { error: updErr } = await supabase
        .from("profiles")
        .update({ avatar: canonical.id })
        .eq("id", user.id);
      if (updErr) return { ok: false, error: updErr.message };

      revalidatePath("/", "layout");
      revalidatePath("/settings");
      revalidatePath("/dashboard");
      revalidatePath("/leaderboard");
      revalidatePath("/battle");
      return { ok: true, avatar: canonical.id };
    }
    return { ok: false, error: error.message };
  }

  const row = data as { avatar: string; unlocked_avatars?: string[] };
  revalidatePath("/", "layout");
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/leaderboard");
  revalidatePath("/battle");
  revalidatePath("/worlds");
  revalidatePath("/ai-tutor");

  return {
    ok: true,
    avatar: row.avatar,
    unlockedAvatars: row.unlocked_avatars,
  };
}
