import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsView } from "@/components/settings/SettingsView";
import { AppHeader } from "@/components/worlds/AppHeader";
import { getAuthenticatedContext } from "@/lib/supabase/auth-helpers";
import { classifyProfileError } from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_USER_SETTINGS, type UserSettings } from "@/types/settings";

export const metadata: Metadata = {
  title: "Settings — CODEVERSE",
  description:
    "Manage your CODEVERSE account profile, learning preferences, appearance, audio, notifications, and security.",
};

async function SettingsContent() {
  const ctx = await getAuthenticatedContext("/settings");
  const supabase = await createClient();

  const { data: settingsRow, error: settingsError } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", ctx.userId)
    .maybeSingle();

  const settingsTableReady =
    classifyProfileError(settingsError) !== "table_missing";

  const initialSettings: UserSettings = settingsRow
    ? {
        learning_difficulty:
          settingsRow.learning_difficulty ??
          DEFAULT_USER_SETTINGS.learning_difficulty,
        daily_goal_minutes:
          settingsRow.daily_goal_minutes ??
          DEFAULT_USER_SETTINGS.daily_goal_minutes,
        editor_theme:
          settingsRow.editor_theme ?? DEFAULT_USER_SETTINGS.editor_theme,
        appearance_mode:
          settingsRow.appearance_mode ?? DEFAULT_USER_SETTINGS.appearance_mode,
        animations_enabled:
          settingsRow.animations_enabled ??
          DEFAULT_USER_SETTINGS.animations_enabled,
        reduced_motion:
          settingsRow.reduced_motion ?? DEFAULT_USER_SETTINGS.reduced_motion,
        master_sound:
          settingsRow.master_sound ?? DEFAULT_USER_SETTINGS.master_sound,
        reward_sound:
          settingsRow.reward_sound ?? DEFAULT_USER_SETTINGS.reward_sound,
        battle_sound:
          settingsRow.battle_sound ?? DEFAULT_USER_SETTINGS.battle_sound,
        sound_volume:
          settingsRow.sound_volume ?? DEFAULT_USER_SETTINGS.sound_volume,
        notify_achievements:
          settingsRow.notify_achievements ??
          DEFAULT_USER_SETTINGS.notify_achievements,
        notify_battle_invites:
          settingsRow.notify_battle_invites ??
          DEFAULT_USER_SETTINGS.notify_battle_invites,
        notify_learning_reminders:
          settingsRow.notify_learning_reminders ??
          DEFAULT_USER_SETTINGS.notify_learning_reminders,
        notify_level_completions:
          settingsRow.notify_level_completions ??
          DEFAULT_USER_SETTINGS.notify_level_completions,
      }
    : DEFAULT_USER_SETTINGS;

  return (
    <>
      <AppHeader
        isAuthenticated={true}
        profile={ctx.profile}
        completedLevelsCount={ctx.completedLevelsCount}
        activePath="settings"
      />
      <main className="relative z-10 flex-1">
        <SettingsView
          userId={ctx.userId}
          email={ctx.email}
          profile={ctx.profile}
          completedLevelsCount={ctx.completedLevelsCount}
          initialSettings={initialSettings}
          settingsTableReady={settingsTableReady}
        />
      </main>
    </>
  );
}

export default function SettingsPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#050816] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_45%_at_15%_10%,rgba(139,92,246,0.16),transparent_60%),radial-gradient(ellipse_55%_45%_at_85%_85%,rgba(34,211,238,0.12),transparent_60%)]"
      />
      <div className="bg-cyber-grid pointer-events-none fixed inset-0 opacity-30" />

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center font-mono text-sm text-cyan-300">
            Loading Settings...
          </div>
        }
      >
        <SettingsContent />
      </Suspense>
    </div>
  );
}
