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
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col justify-between gap-4 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:flex-row sm:items-center sm:p-8"
      >
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--cv-rose)]">
            <Sliders className="h-3.5 w-3.5" />
            Learner Preferences
          </span>
          <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--cv-text)]">
            CODEVERSE Settings
          </h1>
          <p className="mt-1 text-sm text-[var(--cv-muted)]">
            Customize your profile, coding sandbox, audio channels, and account security.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={isPending}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)] disabled:opacity-60"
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
        <div className="mt-5 flex items-start gap-3 border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Run <code>supabase/migrations/005_coding_battle_and_settings.sql</code>{" "}
            in your Supabase SQL Editor to persist learning, appearance, sound, and notification settings in the database.
          </span>
        </div>
      )}

      {saveMessage && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>{saveMessage}</span>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="mt-5 flex items-center gap-2.5 border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-700" />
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
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xs border px-4 py-3 text-left text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                    : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)] hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        <section className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8 lg:col-span-9">
          {/* 1. ACCOUNT SETTINGS */}
          {activeTab === "account" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-normal text-[var(--cv-text)]">
                  Account Profile
                </h2>
                <p className="mt-1 text-xs text-[var(--cv-muted)]">
                  Your username and avatar appear on the public leaderboard and Battle Arena.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="settings-fullname"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
                  >
                    Full Name
                  </label>
                  <input
                    id="settings-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 w-full rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-4 py-2.5 text-sm text-[var(--cv-text)] focus:border-[var(--cv-rose)] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="settings-username"
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
                  >
                    Username
                  </label>
                  <input
                    id="settings-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="mt-1.5 w-full rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-4 py-2.5 text-sm text-[var(--cv-text)] focus:border-[var(--cv-rose)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="settings-email"
                  className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
                >
                  Email Address (Private)
                </label>
                <input
                  id="settings-email"
                  type="email"
                  value={email}
                  readOnly
                  className="mt-1.5 w-full cursor-not-allowed rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-4 py-2.5 text-sm text-[var(--cv-muted)]"
                />
              </div>

              <CharacterArmory
                equippedAvatarId={avatar}
                initialCoins={userCoins}
                initialUnlockedAvatars={profile?.unlocked_avatars}
                completedLevelsCount={completedLevelsCount}
                onSelectEquipped={(id) => setAvatar(id)}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cv-border)] pt-5">
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-ivory)] px-4 py-2 text-xs font-medium text-[var(--cv-text)] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => setActiveTab("privacy")}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--cv-rose)] hover:underline"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Manage Password &amp; Account Deletion
                </button>
              </div>
            </div>
          )}

          {/* 2. LEARNING PREFERENCES */}
          {activeTab === "learning" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-normal text-[var(--cv-text)]">
                  Learning Preferences
                </h2>
                <p className="mt-1 text-xs text-[var(--cv-muted)]">
                  Calibrate your preferred stack, daily goal, difficulty, and code editor theme.
                </p>
              </div>

              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]">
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
                        className={`cursor-pointer rounded-xs border px-3.5 py-2 font-mono text-xs font-semibold transition-colors ${
                          active
                            ? "border-[var(--cv-sage)] bg-[var(--cv-sage)] text-white"
                            : "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)] hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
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
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
                  >
                    Experience Level
                  </label>
                  <select
                    id="pref-experience"
                    value={experienceLevel}
                    onChange={(e) =>
                      setExperienceLevel(e.target.value as ExperienceLevel)
                    }
                    className="mt-1.5 w-full rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-3.5 py-2.5 text-sm text-[var(--cv-text)] focus:border-[var(--cv-rose)] focus:outline-none"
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
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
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
                    className="mt-1.5 w-full rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-3.5 py-2.5 text-sm text-[var(--cv-text)] focus:border-[var(--cv-rose)] focus:outline-none"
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
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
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
                    className="mt-1.5 w-full rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-3.5 py-2.5 text-sm text-[var(--cv-text)] focus:border-[var(--cv-rose)] focus:outline-none"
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
                    className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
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
                    className="mt-1.5 w-full rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-3.5 py-2.5 text-sm text-[var(--cv-text)] focus:border-[var(--cv-rose)] focus:outline-none"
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
                <h2 className="font-serif text-2xl font-normal text-[var(--cv-text)]">
                  Appearance &amp; Motion
                </h2>
                <p className="mt-1 text-xs text-[var(--cv-muted)]">
                  Changes apply immediately across CODEVERSE and persist across logins.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {(
                  [
                    { id: "light", label: "Classic Editorial (Default)", desc: "Crisp #FFFFFF & #F8F7F4 palette" },
                    { id: "dark", label: "Evening Slate (Dark)", desc: "Restrained dark mode palette" },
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
                    className={`cursor-pointer border p-4 text-left transition-colors ${
                      settings.appearance_mode === mode.id
                        ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)]"
                        : "border-[var(--cv-border)] bg-[var(--cv-ivory)] hover:border-[var(--cv-rose)]"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[var(--cv-text)]">{mode.label}</p>
                    <p className="mt-1 text-xs text-[var(--cv-muted)]">{mode.desc}</p>
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-between border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--cv-text)]">
                      Enable UI &amp; Reward Animations
                    </p>
                    <p className="text-xs text-[var(--cv-muted)]">
                      Turn off to keep reward transitions static.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.animations_enabled}
                    onChange={(e) =>
                      updateSettingsField("animations_enabled", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--cv-rose)]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--cv-text)]">
                      Force Reduced Motion
                    </p>
                    <p className="text-xs text-[var(--cv-muted)]">
                      Overrides OS settings to minimize Framer Motion movement.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.reduced_motion}
                    onChange={(e) =>
                      updateSettingsField("reduced_motion", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--cv-rose)]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* 4. SOUND SETTINGS */}
          {activeTab === "sound" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-normal text-[var(--cv-text)]">
                  Audio &amp; Sound Effects
                </h2>
                <p className="mt-1 text-xs text-[var(--cv-muted)]">
                  Controls synthesized Web Audio effects in Missions, Rewards, and Coding Battle.
                </p>
              </div>

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-between border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--cv-text)]">Master Audio</p>
                    <p className="text-xs text-[var(--cv-muted)]">Global mute/unmute switch</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.master_sound}
                    onChange={(e) =>
                      updateSettingsField("master_sound", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--cv-rose)]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--cv-text)]">
                      Star, XP &amp; Coin Reward Chimes
                    </p>
                    <p className="text-xs text-[var(--cv-muted)]">
                      Played when confirming level clear celebrations
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.reward_sound}
                    onChange={(e) =>
                      updateSettingsField("reward_sound", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--cv-rose)]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--cv-text)]">
                      Coding Battle Audio Cues
                    </p>
                    <p className="text-xs text-[var(--cv-muted)]">
                      Match start horn &amp; victory fanfare
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.battle_sound}
                    onChange={(e) =>
                      updateSettingsField("battle_sound", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--cv-rose)]"
                  />
                </label>
              </div>

              <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--cv-text)]">
                  <span>Effect Volume</span>
                  <span className="font-mono text-[var(--cv-rose)]">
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
                  className="mt-3 w-full accent-[var(--cv-rose)]"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => playStarChime(3)}
                    className="cursor-pointer rounded-xs border border-amber-200 bg-amber-50 px-3 py-1.5 font-mono text-xs font-medium text-amber-800 hover:bg-amber-100"
                  >
                    Test Reward Chime
                  </button>
                  <button
                    type="button"
                    onClick={() => playBattleHorn()}
                    className="cursor-pointer rounded-xs border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--cv-rose)] hover:border-[var(--cv-rose)]"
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
                <h2 className="font-serif text-2xl font-normal text-[var(--cv-text)]">
                  In-App Notification Preferences
                </h2>
                <p className="mt-1 text-xs text-[var(--cv-muted)]">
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
                    className="flex cursor-pointer items-center justify-between border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--cv-text)]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[var(--cv-muted)]">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings[item.key]}
                      onChange={(e) =>
                        updateSettingsField(item.key, e.target.checked)
                      }
                      className="h-4 w-4 accent-[var(--cv-rose)]"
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
                <h2 className="font-serif text-2xl font-normal text-[var(--cv-text)]">
                  Privacy &amp; Security
                </h2>
                <p className="mt-1 text-xs text-[var(--cv-muted)]">
                  Strict Row Level Security (RLS) restricts private settings, telemetry, and profiles strictly to your verified session.
                </p>
              </div>

              <div className="space-y-2 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4 text-xs text-[var(--cv-text)]">
                <p className="flex items-center gap-2 font-mono font-semibold text-[var(--cv-sage)]">
                  <Lock className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
                  Active Authenticated Session
                </p>
                <p>Account Email: {email}</p>
                <p>Account ID: {userId.slice(0, 8)}••••••••{userId.slice(-4)}</p>
                <p className="text-[var(--cv-muted)]">
                  Privacy Policy: Email, full name, and private settings are never exposed on public leaderboards or battle rooms—only your public `@username`, avatar, and competitive rating are shown.
                </p>
              </div>

              {/* Change Password */}
              <div className="space-y-4 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5">
                <h3 className="font-serif text-lg font-normal text-[var(--cv-text)]">
                  Change Password
                </h3>
                {passwordError && (
                  <p className="border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    {passwordError}
                  </p>
                )}
                {passwordStatus && (
                  <p className="border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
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
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-4 py-2 text-xs font-medium uppercase tracking-wider text-white hover:bg-[var(--cv-sage-hover)] disabled:opacity-50"
                >
                  {changingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Update Password
                </button>
              </div>

              {/* Danger Zone: Delete Account */}
              <div className="space-y-3 border border-rose-200 bg-rose-50 p-5">
                <h3 className="flex items-center gap-2 font-serif text-lg font-normal text-rose-900">
                  <Trash2 className="h-4 w-4 text-rose-700" />
                  Delete Account Permanently
                </h3>
                <p className="text-xs text-rose-800">
                  This permanently deletes your CODEVERSE account, XP, coins, world progress, battle stats, and settings. Type{" "}
                  <code className="bg-rose-100 px-1.5 py-0.5 font-mono font-bold text-rose-900">
                    DELETE
                  </code>{" "}
                  to confirm.
                </p>

                {deleteError && (
                  <p className="border border-rose-300 bg-rose-100 px-3 py-2 text-xs text-rose-900">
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
                    className="rounded-xs border border-rose-300 bg-[var(--cv-surface)] px-4 py-2 text-sm text-[var(--cv-text)] focus:border-rose-500 focus:outline-none sm:max-w-xs"
                  />
                  <button
                    type="button"
                    disabled={deleting || deleteConfirmText.trim() !== "DELETE"}
                    onClick={handleDeleteAccount}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xs border border-rose-700 bg-rose-700 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-45"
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
