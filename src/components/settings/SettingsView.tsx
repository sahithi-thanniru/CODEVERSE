"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  Bell,
  BookOpen,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Palette,
  Save,
  Shield,
  Sliders,
  Trash2,
  User,
  Volume2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { signOutAction } from "@/app/actions/auth";
import {
  deleteAccountAction,
  saveUserSettingsAction,
} from "@/app/actions/settings";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { CharacterArmory } from "@/components/settings/CharacterArmory";
import {
  ANIMATIONS_PREF_STORAGE_KEY,
  APPEARANCE_STORAGE_KEY,
  EDITOR_THEME_STORAGE_KEY,
  MOTION_PREF_STORAGE_KEY,
  PREFERENCES_SYNC_EVENT,
  type ClientPreferencesDetail,
} from "@/components/ui/MotionProvider";
import {
  EXPERIENCE_LEVELS,
  ONBOARDING_LANGUAGES,
} from "@/data/onboarding";
import {
  playBattleHorn,
  playStarChime,
  saveSoundConfig,
} from "@/lib/audio/reward-sound";
import { createClient } from "@/lib/supabase/client";
import { validatePassword } from "@/lib/validation/auth";
import type { ExperienceLevel, UserProfile } from "@/types/profile";
import type {
  AppearanceMode,
  EditorTheme,
  LearningDifficultyPreference,
  UserSettings,
} from "@/types/settings";

type SettingsTab =
  | "account"
  | "learning"
  | "appearance"
  | "sound"
  | "notifications"
  | "privacy";

interface SettingsViewProps {
  userId: string;
  email: string;
  profile: UserProfile | null;
  completedLevelsCount?: number;
  initialSettings: UserSettings;
  settingsTableReady: boolean;
}

const TABS: { id: SettingsTab; label: string; icon: typeof User }[] = [
  { id: "account", label: "Account", icon: User },
  { id: "learning", label: "Learning", icon: BookOpen },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "sound", label: "Sound", icon: Volume2 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy & Security", icon: Shield },
];

function syncLocalPreferences(next: UserSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(APPEARANCE_STORAGE_KEY, next.appearance_mode);
    window.localStorage.setItem(
      MOTION_PREF_STORAGE_KEY,
      String(next.reduced_motion)
    );
    window.localStorage.setItem(
      ANIMATIONS_PREF_STORAGE_KEY,
      String(next.animations_enabled)
    );
    window.localStorage.setItem(EDITOR_THEME_STORAGE_KEY, next.editor_theme);
  } catch {
    // Ignore storage errors
  }

  saveSoundConfig({
    masterSound: next.master_sound,
    rewardSound: next.reward_sound,
    battleSound: next.battle_sound,
    volume: next.sound_volume,
  });

  const detail: ClientPreferencesDetail = {
    appearanceMode: next.appearance_mode,
    animationsEnabled: next.animations_enabled,
    reducedMotion: next.reduced_motion,
    editorTheme: next.editor_theme,
  };
  window.dispatchEvent(new CustomEvent(PREFERENCES_SYNC_EVENT, { detail }));
}

export function SettingsView({
  userId,
  email,
  profile,
  completedLevelsCount = 0,
  initialSettings,
  settingsTableReady,
}: SettingsViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SettingsTab>("account");

  // Account & Profile state
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [username, setUsername] = useState(profile?.username ?? "");
  const [avatar, setAvatar] = useState(profile?.avatar ?? "cyber-knight");
  const [preferredLanguages, setPreferredLanguages] = useState<string[]>(
    profile?.preferred_languages ?? ["Python"]
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    profile?.experience_level ?? "Beginner"
  );
  const [settings, setSettings] = useState<UserSettings>(initialSettings);

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Password change state
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  // Account delete confirmation
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const userCoins = profile?.coins ?? 0;

  // Sync SSR-loaded user preferences to DOM/audio cleanly after mount (never during render)
  useEffect(() => {
    syncLocalPreferences(initialSettings);
  }, [initialSettings]);

  const updateSettingsField = <K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    syncLocalPreferences(next);
  };

  const toggleLanguage = (langId: string) => {
    setPreferredLanguages((prev) => {
      if (prev.includes(langId)) {
        return prev.length > 1 ? prev.filter((l) => l !== langId) : prev;
      }
      return [...prev, langId];
    });
  };

  const handleSaveAll = () => {
    setSaveError(null);
    setSaveMessage(null);
    syncLocalPreferences(settings);

    startTransition(async () => {
      const res = await saveUserSettingsAction({
        fullName,
        username,
        avatar,
        preferredLanguages,
        experienceLevel,
        settings,
      });

      if (!res.ok) {
        setSaveError(res.error);
        return;
      }
      setSaveMessage(res.message);
      router.refresh();
    });
  };

  const handleChangePassword = async () => {
    setPasswordError(null);
    setPasswordStatus(null);
    const pwdErr = validatePassword(newPassword);
    if (pwdErr) {
      setPasswordError(pwdErr);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setChangingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordError(error.message);
        setChangingPassword(false);
        return;
      }
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordStatus("Password updated cleanly for your active session.");
      setChangingPassword(false);
    } catch {
      setPasswordError("Unable to update password right now.");
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    setDeleting(true);
    try {
      const res = await deleteAccountAction(deleteConfirmText);
      if (!res.ok) {
        setDeleteError(res.error ?? "Unable to delete account.");
        setDeleting(false);
        return;
      }
      router.push("/login");
      router.refresh();
    } catch {
      setDeleteError("Network error deleting account.");
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="card-surface flex flex-col justify-between gap-4 rounded-3xl border border-white/12 p-6 sm:flex-row sm:items-center sm:p-8"
      >
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/12 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
            <Sliders className="h-3.5 w-3.5" />
            Player Preferences
          </span>
          <h1 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
            CODEVERSE Settings
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Customize your profile, coding sandbox, audio channels, and account security.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={isPending}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.6)] transition-all hover:brightness-110 disabled:opacity-60"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{isPending ? "Saving..." : "Save Changes"}</span>
        </button>
      </motion.section>

      {!settingsTableReady && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Run <code>supabase/migrations/005_coding_battle_and_settings.sql</code>{" "}
            in your Supabase SQL Editor to persist learning, appearance, sound, and notification settings in the database.
          </span>
        </div>
      )}

      {saveMessage && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 rounded-2xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="mt-5 flex items-center gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Main Split Layout: Sidebar Tabs + Panel */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <aside
          aria-label="Settings Sections"
          className="flex gap-2 overflow-x-auto pb-1 lg:col-span-3 lg:flex-col lg:overflow-visible"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "border-cyan-400/55 bg-cyan-500/15 text-cyan-200 shadow-[0_0_20px_-6px_rgba(34,211,238,0.5)]"
                    : "border-white/10 bg-[#080d22]/85 text-slate-300 hover:border-purple-400/40 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        <section className="card-surface rounded-3xl border border-white/12 p-6 sm:p-8 lg:col-span-9">
          {/* 1. ACCOUNT SETTINGS */}
          {activeTab === "account" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Account Profile
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Your username and avatar appear on the public leaderboard and Battle Arena.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="settings-fullname"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="settings-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d]/90 px-4 py-2.5 text-sm text-white focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="settings-username"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Username
                  </label>
                  <input
                    id="settings-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d]/90 px-4 py-2.5 text-sm text-white focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="settings-email"
                  className="block font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Email Address (Private)
                </label>
                <input
                  id="settings-email"
                  type="email"
                  value={email}
                  readOnly
                  className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-white/10 bg-[#050918]/80 px-4 py-2.5 text-sm text-slate-400"
                />
              </div>

              <CharacterArmory
                equippedAvatarId={avatar}
                initialCoins={userCoins}
                initialUnlockedAvatars={profile?.unlocked_avatars}
                completedLevelsCount={completedLevelsCount}
                onSelectEquipped={(id) => setAvatar(id)}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-[#0a1026] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-400/50 hover:text-rose-200"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => setActiveTab("privacy")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Manage Password & Account Deletion
                </button>
              </div>
            </div>
          )}

          {/* 2. LEARNING PREFERENCES */}
          {activeTab === "learning" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Learning Preferences
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Calibrate your preferred stack, daily goal, difficulty, and code editor theme.
                </p>
              </div>

              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Preferred Programming Languages
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {ONBOARDING_LANGUAGES.map((lang) => {
                    const active = preferredLanguages.includes(lang.id);
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => toggleLanguage(lang.id)}
                        className={`cursor-pointer rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold transition-all ${
                          active
                            ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                            : "border-white/10 bg-[#060b1d] text-slate-400 hover:text-white"
                        }`}
                      >
                        {lang.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pref-experience"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Experience Level
                  </label>
                  <select
                    id="pref-experience"
                    value={experienceLevel}
                    onChange={(e) =>
                      setExperienceLevel(e.target.value as ExperienceLevel)
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/70 focus:outline-none"
                  >
                    {EXPERIENCE_LEVELS.map((tier) => (
                      <option key={tier.id} value={tier.id}>
                        {tier.id} — {tier.rankTitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-difficulty"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Practice Difficulty Preference
                  </label>
                  <select
                    id="pref-difficulty"
                    value={settings.learning_difficulty}
                    onChange={(e) =>
                      updateSettingsField(
                        "learning_difficulty",
                        e.target.value as LearningDifficultyPreference
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/70 focus:outline-none"
                  >
                    <option value="Adaptive">Adaptive (Recommended)</option>
                    <option value="Beginner">Beginner Focus</option>
                    <option value="Intermediate">Intermediate Focus</option>
                    <option value="Advanced">Advanced Focus</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-goal"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Daily Learning Goal
                  </label>
                  <select
                    id="pref-goal"
                    value={settings.daily_goal_minutes}
                    onChange={(e) =>
                      updateSettingsField(
                        "daily_goal_minutes",
                        Number(e.target.value) as 10 | 20 | 30 | 45 | 60
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/70 focus:outline-none"
                  >
                    <option value={10}>10 mins / day (Casual)</option>
                    <option value={20}>20 mins / day (Steady)</option>
                    <option value={30}>30 mins / day (Focused)</option>
                    <option value={45}>45 mins / day (Intense)</option>
                    <option value={60}>60 mins / day (Champion)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-editor-theme"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    Code Editor Theme
                  </label>
                  <select
                    id="pref-editor-theme"
                    value={settings.editor_theme}
                    onChange={(e) =>
                      updateSettingsField(
                        "editor_theme",
                        e.target.value as EditorTheme
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/70 focus:outline-none"
                  >
                    <option value="cyber-navy">Cyber Navy (Default)</option>
                    <option value="midnight-purple">Midnight Purple</option>
                    <option value="matrix-cyan">Matrix Cyan</option>
                    <option value="high-contrast">High Contrast Dark</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 3. APPEARANCE */}
          {activeTab === "appearance" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Appearance & Motion
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Changes apply immediately across CODEVERSE and persist across logins.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {(
                  [
                    { id: "dark", label: "Dark Mode", desc: "Signature neon navy" },
                    { id: "light", label: "Light Mode", desc: "High-brightness view" },
                    { id: "system", label: "System Default", desc: "Matches OS preference" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      updateSettingsField(
                        "appearance_mode",
                        mode.id as AppearanceMode
                      )
                    }
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                      settings.appearance_mode === mode.id
                        ? "border-cyan-400 bg-cyan-500/15"
                        : "border-white/10 bg-[#060b1d] hover:border-purple-400/45"
                    }`}
                  >
                    <p className="text-sm font-bold text-white">{mode.label}</p>
                    <p className="mt-1 text-xs text-slate-400">{mode.desc}</p>
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Enable UI & Reward Animations
                    </p>
                    <p className="text-xs text-slate-400">
                      Turn off to keep reward transitions static.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.animations_enabled}
                    onChange={(e) =>
                      updateSettingsField("animations_enabled", e.target.checked)
                    }
                    className="h-4 w-4 accent-cyan-400"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Force Reduced Motion
                    </p>
                    <p className="text-xs text-slate-400">
                      Overrides OS settings to minimize Framer Motion movement.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.reduced_motion}
                    onChange={(e) =>
                      updateSettingsField("reduced_motion", e.target.checked)
                    }
                    className="h-4 w-4 accent-purple-400"
                  />
                </label>
              </div>
            </div>
          )}

          {/* 4. SOUND SETTINGS */}
          {activeTab === "sound" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Audio & Sound Effects
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Controls synthesized Web Audio effects in Missions, Rewards, and Coding Battle.
                </p>
              </div>

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">Master Audio</p>
                    <p className="text-xs text-slate-400">Global mute/unmute switch</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.master_sound}
                    onChange={(e) =>
                      updateSettingsField("master_sound", e.target.checked)
                    }
                    className="h-4 w-4 accent-cyan-400"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Star, XP & Coin Reward Chimes
                    </p>
                    <p className="text-xs text-slate-400">
                      Played when confirming level clear celebrations
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.reward_sound}
                    onChange={(e) =>
                      updateSettingsField("reward_sound", e.target.checked)
                    }
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Coding Battle Audio Cues
                    </p>
                    <p className="text-xs text-slate-400">
                      Match start horn & victory fanfare
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.battle_sound}
                    onChange={(e) =>
                      updateSettingsField("battle_sound", e.target.checked)
                    }
                    className="h-4 w-4 accent-purple-400"
                  />
                </label>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                  <span>Effect Volume</span>
                  <span className="font-mono text-cyan-300">
                    {settings.sound_volume}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.sound_volume}
                  onChange={(e) =>
                    updateSettingsField("sound_volume", Number(e.target.value))
                  }
                  className="mt-3 w-full accent-cyan-400"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => playStarChime(3)}
                    className="cursor-pointer rounded-lg border border-amber-400/35 bg-amber-500/12 px-3 py-1.5 font-mono text-xs text-amber-200"
                  >
                    Test Reward Chime
                  </button>
                  <button
                    type="button"
                    onClick={() => playBattleHorn()}
                    className="cursor-pointer rounded-lg border border-purple-400/35 bg-purple-500/12 px-3 py-1.5 font-mono text-xs text-purple-200"
                  >
                    Test Battle Horn
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  In-App Notification Preferences
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Saved to your Supabase profile and honored across banners and battle invites.
                </p>
              </div>

              <div className="space-y-3">
                {(
                  [
                    {
                      key: "notify_achievements",
                      title: "Milestone & Achievement Alerts",
                      desc: "Show stage badge & milestone banners on level clears.",
                    },
                    {
                      key: "notify_battle_invites",
                      title: "Battle Room Activity Notices",
                      desc: "Highlight opponent join and completion status updates.",
                    },
                    {
                      key: "notify_learning_reminders",
                      title: "Daily Goal Reminders",
                      desc: "Display daily goal status inside your dashboard.",
                    },
                    {
                      key: "notify_level_completions",
                      title: "Level Completion Confirmation Banners",
                      desc: "Show victory summary rewards upon clearing missions.",
                    },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings[item.key]}
                      onChange={(e) =>
                        updateSettingsField(item.key, e.target.checked)
                      }
                      className="h-4 w-4 accent-cyan-400"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* 6. PRIVACY & SECURITY */}
          {activeTab === "privacy" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Privacy & Security
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Strict Row Level Security (RLS) restricts private settings, telemetry, and profiles strictly to your verified session.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4 text-xs text-slate-300 space-y-2">
                <p className="flex items-center gap-2 font-mono text-cyan-300">
                  <Lock className="h-3.5 w-3.5" />
                  Active Authenticated Session
                </p>
                <p>Account Email: {email}</p>
                <p>Account ID: {userId.slice(0, 8)}••••••••{userId.slice(-4)}</p>
                <p className="text-slate-400">
                  Privacy Policy: Email, full name, and private settings are never exposed on public leaderboards or battle rooms—only your public `@username`, avatar, and competitive rating are shown.
                </p>
              </div>

              {/* Change Password */}
              <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5 space-y-4">
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                  Change Password
                </h3>
                {passwordError && (
                  <p className="rounded-xl border border-rose-400/40 bg-rose-500/12 px-3 py-2 text-xs text-rose-200">
                    {passwordError}
                  </p>
                )}
                {passwordStatus && (
                  <p className="rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3 py-2 text-xs text-emerald-200">
                    {passwordStatus}
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <PasswordInput
                    id="settings-new-pwd"
                    name="newPassword"
                    label="New Password"
                    value={newPassword}
                    onChange={setNewPassword}
                    placeholder="Min 8 chars, letter & number"
                    disabled={changingPassword}
                  />
                  <PasswordInput
                    id="settings-confirm-pwd"
                    name="confirmPassword"
                    label="Confirm Password"
                    value={confirmNewPassword}
                    onChange={setConfirmNewPassword}
                    placeholder="Repeat new password"
                    disabled={changingPassword}
                  />
                </div>

                <button
                  type="button"
                  disabled={changingPassword}
                  onClick={handleChangePassword}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                >
                  {changingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Update Password
                </button>
              </div>

              {/* Danger Zone: Delete Account */}
              <div className="rounded-2xl border border-rose-400/35 bg-rose-500/8 p-5 space-y-3">
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-rose-200">
                  <Trash2 className="h-4 w-4" />
                  Delete Account Permanently
                </h3>
                <p className="text-xs text-rose-100/80">
                  This permanently deletes your CODEVERSE account, XP, coins, world progress, battle stats, and settings. Type{" "}
                  <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono font-bold text-rose-200">
                    DELETE
                  </code>{" "}
                  to confirm.
                </p>

                {deleteError && (
                  <p className="rounded-xl border border-rose-400/45 bg-rose-500/20 px-3 py-2 text-xs text-rose-100">
                    {deleteError}
                  </p>
                )}

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="Type DELETE to confirm"
                    aria-label="Confirm account deletion by typing DELETE"
                    className="rounded-xl border border-rose-400/35 bg-[#0a0614] px-4 py-2 text-sm text-white focus:border-rose-400 focus:outline-none sm:max-w-xs"
                  />
                  <button
                    type="button"
                    disabled={deleting || deleteConfirmText.trim() !== "DELETE"}
                    onClick={handleDeleteAccount}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-400/60 bg-rose-600/80 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Delete My Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
