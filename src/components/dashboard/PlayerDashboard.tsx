import {
  AlertTriangle,
  ArrowRight,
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
  const nextTopic = learningProfile?.recommendedNextTopic;

  const continueHref = nextTopic
    ? `/worlds/${nextTopic.worldSlug}${nextTopic.targetLevelNumber ? `/level/${nextTopic.targetLevelNumber}` : ""}`
    : "/worlds";

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--cv-bg)] text-[var(--cv-text)]">
      <AppHeader
        isAuthenticated={true}
        profile={profile}
        completedLevelsCount={completedLevelsCount}
        activePath="dashboard"
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {profileErrorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
            <div>
              <p className="font-semibold">
                {profileStatus === "permission_denied"
                  ? "Profile Permission Error"
                  : profileStatus === "table_missing"
                    ? "Profiles Table Not Found"
                    : "Profile Load Error"}
              </p>
              <p className="mt-1 text-xs text-rose-700">
                {profileErrorMessage}
              </p>
            </div>
          </div>
        )}

        {/* Structured Welcome & Profile Overview Section */}
        <section className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <GamingAvatar
                avatarId={avatarId}
                completedLevels={completedLevelsCount}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] px-3 py-0.5 font-mono text-[11px] font-semibold text-[var(--cv-sage)]">
                    LVL {currentLevel}
                  </span>
                  <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3 py-0.5 font-mono text-[11px] font-semibold text-[var(--cv-rose)]">
                    {experience}
                  </span>
                  <span
                    className={`border px-3 py-0.5 font-mono text-[11px] font-semibold ${evolutionMeta.badgeCls}`}
                  >
                    Stage {evolutionMeta.stageNumber}: {evolutionMeta.title}
                  </span>
                </div>

                <h1 className="mt-2.5 font-serif text-2xl font-normal text-[var(--cv-text)] sm:text-3xl">
                  Welcome back, {displayName}
                </h1>
                <p className="mt-1 font-mono text-xs text-[var(--cv-rose)] sm:text-sm">
                  @{displayUsername}{" "}
                  <span className="text-[var(--cv-muted)]">
                    • {avatarMeta.name} ({avatarMeta.role})
                  </span>
                </p>
                <p className="mt-1 text-xs text-[var(--cv-muted)]">{email}</p>
              </div>
            </div>

            {/* Structured XP, Coins & Stars Summary */}
            <dl className="grid grid-cols-3 gap-3 sm:min-w-[340px]">
              <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4 text-center">
                <dt className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
                  XP
                </dt>
                <dd className="mt-1 font-serif text-xl font-normal text-[var(--cv-text)]">
                  {xp}
                </dd>
              </div>
              <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4 text-center">
                <dt className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
                  <Coins className="h-3.5 w-3.5 text-amber-700" />
                  Coins
                </dt>
                <dd className="mt-1 font-serif text-xl font-normal text-[var(--cv-text)]">
                  {coins}
                </dd>
              </div>
              <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4 text-center">
                <dt className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
                  <Star className="h-3.5 w-3.5 text-amber-600" />
                  Stars
                </dt>
                <dd className="mt-1 font-serif text-xl font-normal text-[var(--cv-text)]">
                  {stars}
                </dd>
              </div>
            </dl>
          </div>

          {/* Current Learning Path & Continue Strip */}
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[var(--cv-border)] pt-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--cv-rose)]">
                Continue Learning
              </p>
              <p className="mt-1 text-sm text-[var(--cv-text)]">
                {nextTopic
                  ? `${nextTopic.worldName} — ${nextTopic.topic} (${completedLevelsCount} levels completed overall)`
                  : `${completedLevelsCount} learning levels cleared across your selected coding worlds.`}
              </p>
            </div>
            <Link
              href={continueHref}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
            >
              <span>
                {nextTopic?.targetLevelNumber
                  ? `Resume Level ${nextTopic.targetLevelNumber}`
                  : "Continue in Worlds"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* AI Learning Insights, Mastery & Recommended Topics */}
        <AILearningInsightsSection
          learningProfile={learningProfile}
          migration007Pending={migration007Pending}
        />

        {/* Character Evolution Section */}
        <CharacterEvolutionSection
          avatarId={avatarId}
          completedLevelsCount={completedLevelsCount}
          progressRows={progressRows}
          accountCreatedAt={profile?.created_at}
        />

        {/* Selected Curriculum Tracks & Workspace Actions */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 lg:col-span-2">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--cv-border)] pb-4">
              <h2 className="font-serif text-xl font-normal text-[var(--cv-text)]">
                Selected Coding Worlds &amp; Focus Languages
              </h2>
              <Link
                href="/worlds"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cv-rose)] hover:underline"
              >
                <Compass className="h-3.5 w-3.5" />
                Browse All Worlds
              </Link>
            </div>

            {languages.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {languages.map((lang) => (
                  <span
                    key={lang}
                    className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--cv-sage)]"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[var(--cv-muted)]">
                No preferred languages selected yet.
              </p>
            )}

            <div className="mt-6 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
                <Swords className="h-4 w-4" />
                Curriculum Standing
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--cv-muted)]">
                Your learner profile is synced with Supabase. Every world tracks
                Beginner, Intermediate, and Advanced progression independently,
                with chapter assessments every 10 levels and major boss
                milestones every 50 levels.
              </p>
            </div>
          </section>

          <section className="flex flex-col justify-between border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6">
            <div>
              <div className="flex h-10 w-10 items-center justify-center border border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-rose)]">
                <Trophy className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-xl font-normal text-[var(--cv-text)]">
                Quick Workspace Links
              </h2>
              <p className="mt-1.5 text-sm text-[var(--cv-muted)]">
                Jump directly to missions, AI mentoring, competitive battles, or
                profile customization.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Link
                href="/worlds"
                className="inline-flex items-center justify-center rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
              >
                Explore Coding Worlds
              </Link>
              <Link
                href="/ai-tutor"
                className="inline-flex items-center justify-center gap-2 rounded-xs border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[var(--cv-rose)] transition-colors hover:border-[var(--cv-rose)]"
              >
                <Bot className="h-4 w-4" />
                Open AI Tutor Studio
              </Link>
              <Link
                href="/battle"
                className="inline-flex items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[var(--cv-sage)] transition-colors hover:border-[var(--cv-sage)]"
              >
                <Swords className="h-4 w-4" />
                Enter Coding Battle
              </Link>
              <Link
                href="/leaderboard"
                className="inline-flex items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
              >
                View Leaderboard
              </Link>
              <Link
                href="/settings"
                className="inline-flex items-center justify-center gap-2 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[var(--cv-muted)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
              >
                <Settings className="h-4 w-4" />
                Settings &amp; Character Armory
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
