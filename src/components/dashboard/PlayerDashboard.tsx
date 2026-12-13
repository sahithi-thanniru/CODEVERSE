import {
  AlertTriangle,
  Bot,
  Coins,
  Compass,
  Settings,
  Sparkles,
  Star,
  Swords,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { AILearningInsightsSection } from "@/components/dashboard/AILearningInsightsSection";
import { CharacterEvolutionSection } from "@/components/evolution/CharacterEvolutionSection";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import { AppHeader } from "@/components/worlds/AppHeader";
import { resolveCharacterAvatar } from "@/data/avatars";
import { resolveEvolutionStage } from "@/data/evolution";
import type { StudentLearningProfile } from "@/lib/ai/learning-profile";
import type { CompletedLevelRowSummary } from "@/lib/supabase/auth-helpers";
import type { ProfileLookupStatus } from "@/lib/supabase/profile-errors";
import type { UserProfile } from "@/types/profile";

interface PlayerDashboardProps {
  email: string;
  fullNameFallback: string;
  usernameFallback: string | null;
  profile: UserProfile | null;
  profileStatus: ProfileLookupStatus;
  profileErrorMessage: string | null;
  completedLevelsCount?: number;
  progressRows?: CompletedLevelRowSummary[];
  learningProfile?: StudentLearningProfile | null;
  migration007Pending?: boolean;
}

export function PlayerDashboard({
  email,
  fullNameFallback,
  usernameFallback,
  profile,
  profileStatus,
  profileErrorMessage,
  completedLevelsCount = 0,
  progressRows = [],
  learningProfile = null,
  migration007Pending = false,
}: PlayerDashboardProps) {
  const displayName =
    profile?.full_name?.trim() || fullNameFallback || "Code Adventurer";
  const displayUsername = profile?.username || usernameFallback || "hero";
  const avatarId = profile?.avatar || "neon-knight";
  const avatarMeta = resolveCharacterAvatar(avatarId);
  const evolutionMeta = resolveEvolutionStage(completedLevelsCount);
  const languages = profile?.preferred_languages ?? [];
  const experience = profile?.experience_level ?? "Beginner";
  const xp = profile?.xp ?? 0;
  const coins = profile?.coins ?? 0;
  const stars = profile?.stars ?? 0;
  const currentLevel = profile?.current_level ?? 1;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#050816] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_45%_at_15%_10%,rgba(139,92,246,0.18),transparent_60%),radial-gradient(ellipse_55%_45%_at_85%_85%,rgba(34,211,238,0.14),transparent_60%)]"
      />
      <div className="bg-cyber-grid pointer-events-none fixed inset-0 opacity-30" />

      <AppHeader
        isAuthenticated={true}
        profile={profile}
        completedLevelsCount={completedLevelsCount}
        activePath="dashboard"
      />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {profileErrorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-400/40 bg-rose-500/12 p-4 text-sm text-rose-200"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">
                {profileStatus === "permission_denied"
                  ? "Profile Permission Error"
                  : profileStatus === "table_missing"
                    ? "Profiles Table Not Found"
                    : "Profile Load Error"}
              </p>
              <p className="mt-1 text-xs text-rose-100/85">
                {profileErrorMessage}
              </p>
            </div>
          </div>
        )}

        {/* Hero Player Banner */}
        <section className="card-surface rounded-3xl border border-white/12 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <GamingAvatar
                avatarId={avatarId}
                completedLevels={completedLevelsCount}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-cyan-400/35 bg-cyan-400/12 px-3 py-0.5 font-mono text-xs font-semibold text-cyan-200">
                    LVL {currentLevel}
                  </span>
                  <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-0.5 font-mono text-xs font-semibold text-purple-200">
                    {experience}
                  </span>
                  <span
                    className={`rounded-full border px-3 py-0.5 font-mono text-xs font-semibold ${evolutionMeta.badgeCls}`}
                  >
                    Stage {evolutionMeta.stageNumber}: {evolutionMeta.title}
                  </span>
                </div>

                <h1 className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
                  {displayName}
                </h1>
                <p className="mt-1 font-mono text-sm text-cyan-300">
                  @{displayUsername}{" "}
                  <span className="text-slate-400">
                    • {avatarMeta.name} ({avatarMeta.role})
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-400">{email}</p>
              </div>
            </div>

            {/* Live Player Stats */}
            <dl className="grid grid-cols-3 gap-3 sm:min-w-[340px]">
              <div className="rounded-2xl border border-white/10 bg-[#060b1d]/85 p-4 text-center">
                <dt className="flex items-center justify-center gap-1 font-mono text-[11px] uppercase text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  XP
                </dt>
                <dd className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  {xp}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#060b1d]/85 p-4 text-center">
                <dt className="flex items-center justify-center gap-1 font-mono text-[11px] uppercase text-slate-400">
                  <Coins className="h-3.5 w-3.5 text-purple-300" />
                  Coins
                </dt>
                <dd className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  {coins}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#060b1d]/85 p-4 text-center">
                <dt className="flex items-center justify-center gap-1 font-mono text-[11px] uppercase text-slate-400">
                  <Star className="h-3.5 w-3.5 text-cyan-300" />
                  Stars
                </dt>
                <dd className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  {stars}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* YOUR AI LEARNING INSIGHTS */}
        <AILearningInsightsSection
          learningProfile={learningProfile}
          migration007Pending={migration007Pending}
        />

        {/* Preferred Realms & Next Destinations */}
        <CharacterEvolutionSection
          avatarId={avatarId}
          completedLevelsCount={completedLevelsCount}
          progressRows={progressRows}
          accountCreatedAt={profile?.created_at}
        />

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="card-surface rounded-2xl border border-white/10 p-6 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                Selected Coding Worlds
              </h2>
              <Link
                href="/worlds"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                <Compass className="h-3.5 w-3.5" />
                Browse All Worlds
              </Link>
            </div>

            {languages.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2.5">
                {languages.map((lang) => (
                  <span
                    key={lang}
                    className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 font-mono text-xs font-semibold text-cyan-200"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                No preferred languages selected yet.
              </p>
            )}

            <div className="mt-6 rounded-2xl border border-white/10 bg-[#060b1d]/85 p-4">
              <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-purple-300">
                <Swords className="h-4 w-4" />
                Mission Status
              </p>
              <p className="mt-2 text-sm text-slate-300">
                Your hero profile is active and synced with Supabase. Interactive
                missions and 10-level boss challenges will launch here in the
                upcoming gameplay milestone.
              </p>
            </div>
          </section>

          <section className="card-surface flex flex-col justify-between rounded-2xl border border-white/10 p-6">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/35 bg-purple-500/15 text-purple-300">
                <Trophy className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                Arena Readiness
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Session persistence and row-level profile protection are active.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/worlds"
                className="inline-flex items-center justify-center rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110"
              >
                Explore Coding Worlds
              </Link>
              <Link
                href="/ai-tutor"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-2.5 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/25"
              >
                <Bot className="h-4 w-4 text-cyan-300" />
                Open AI Tutor Studio
              </Link>
              <Link
                href="/battle"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-400/35 bg-purple-500/15 px-4 py-2.5 text-sm font-semibold text-purple-100 transition-colors hover:bg-purple-500/25"
              >
                <Swords className="h-4 w-4 text-cyan-300" />
                Enter Coding Battle
              </Link>
              <Link
                href="/leaderboard"
                className="inline-flex items-center justify-center rounded-xl border border-white/12 bg-[#0a1026] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-cyan-200"
              >
                View Leaderboard
              </Link>
              <Link
                href="/settings"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#070b1e] px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
              >
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
