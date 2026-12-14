"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  Layers,
  Lock,
  Sparkles,
  Swords,
  Unlock,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { WorldEmblem } from "@/components/worlds/WorldEmblem";
import {
  ALL_WORLDS_FOR_ROUTING,
  CODING_WORLDS_LIST,
  computeUnlockedUpToLevel,
  getCompletedLevelsSet,
  getStageProgress,
  isWorldUnlocked,
  WORLD_CATEGORIES_ORDER,
} from "@/data/worlds";
import type { UserProfile } from "@/types/profile";
import type {
  UserLevelProgress,
  UserWorldState,
  WorldCategory,
} from "@/types/worlds";

interface WorldExplorerGridProps {
  isAuthenticated: boolean;
  profile: UserProfile | null;
  progressRows: UserLevelProgress[];
  worldStates?: UserWorldState[];
  progressTableReady: boolean;
  curriculumMigrationReady?: boolean;
}

const CATEGORY_FILTERS: ("All" | WorldCategory)[] = [
  "All",
  ...WORLD_CATEGORIES_ORDER,
];

const CATEGORY_BADGES: Record<WorldCategory, string> = {
  Programming:
    "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]",
  "Web Development":
    "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]",
  Databases:
    "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-text)]",
  "Computer Science":
    "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]",
  "Advanced Technology":
    "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]",
};

export function WorldExplorerGrid({
  isAuthenticated,
  profile,
  progressRows,
  worldStates = [],
  progressTableReady,
  curriculumMigrationReady = true,
}: WorldExplorerGridProps) {
  const [filter, setFilter] = useState<"All" | WorldCategory>("All");

  const userXp = profile?.xp ?? 0;
  const totalLevelsCompleted = progressRows.length;
  const totalPlayableCampaign = CODING_WORLDS_LIST.reduce(
    (sum, world) => sum + world.levels.length,
    0
  );
  const totalRoadmapLevels = CODING_WORLDS_LIST.reduce(
    (sum, world) => sum + world.totalLevels,
    0
  );

  const listedSlugs = new Set(CODING_WORLDS_LIST.map((w) => w.slug));
  const legacySavedWorlds = ALL_WORLDS_FOR_ROUTING.filter(
    (w) =>
      !listedSlugs.has(w.slug) &&
      progressRows.some((r) => r.world_slug === w.slug)
  );

  const baseList =
    filter === "All"
      ? [...CODING_WORLDS_LIST, ...legacySavedWorlds]
      : [...CODING_WORLDS_LIST, ...legacySavedWorlds].filter(
          (w) => w.category === filter
        );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {!progressTableReady && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">
              World progress table not detected yet.
            </p>
            <p className="mt-1 text-xs text-amber-800">
              You can explore and play all unlocked worlds right now. Run{" "}
              <code>supabase/migrations/002_create_world_progress.sql</code>{" "}
              and{" "}
              <code>004_leaderboard_and_curriculum_upgrade.sql</code> in your
              Supabase SQL Editor to persist completions and rewards.
            </p>
          </div>
        </div>
      )}

      {progressTableReady && !curriculumMigrationReady && (
        <div className="mb-6 flex items-start gap-3 border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] p-4 text-sm text-[var(--cv-sage)]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">
              Multi-world curriculum tables need migration update.
            </p>
            <p className="mt-1 text-xs opacity-90">
              Run{" "}
              <code>supabase/migrations/004_leaderboard_and_curriculum_upgrade.sql</code>{" "}
              in your Supabase SQL Editor to enable 24-world progression, placement stages, and leaderboard stats.
            </p>
          </div>
        </div>
      )}

      {/* Editorial Explorer Masthead */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--cv-rose)]">
              <Compass className="h-3.5 w-3.5" />
              Curriculum Directory • {CODING_WORLDS_LIST.length} Coding Realms
            </span>
            <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[var(--cv-text)] sm:text-4xl">
              Explore Coding Worlds
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--cv-muted)] sm:text-base">
              Every language and technology discipline follows one unified
              3-stage progression (Beginner, Intermediate, Advanced — 150 levels
              per world) with independent per-world progress and milestone
              assessments.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[360px]">
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-4 py-3 text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--cv-muted)]">
                Worlds / Lvls
              </p>
              <p className="mt-1 font-serif text-lg font-medium text-[var(--cv-text)] sm:text-xl">
                {CODING_WORLDS_LIST.length} / {totalRoadmapLevels}
              </p>
            </div>
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-4 py-3 text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--cv-muted)]">
                Cleared
              </p>
              <p className="mt-1 font-serif text-lg font-medium text-[var(--cv-sage)] sm:text-xl">
                {totalLevelsCompleted}/{totalPlayableCampaign}
              </p>
            </div>
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-4 py-3 text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--cv-muted)]">
                Your XP
              </p>
              <p className="mt-1 font-serif text-lg font-medium text-[var(--cv-rose)] sm:text-xl">
                {userXp}
              </p>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cv-border)] pt-5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter worlds by category"
          >
            {CATEGORY_FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filter === tab}
                onClick={() => setFilter(tab)}
                className={`cursor-pointer rounded-xs px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  filter === tab
                    ? "border border-[var(--cv-sage)] bg-[var(--cv-sage)] text-white"
                    : "border border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)] hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {!isAuthenticated ? (
            <p className="text-xs text-[var(--cv-muted)]">
              Previewing as guest —{" "}
              <Link
                href="/login"
                className="font-semibold text-[var(--cv-rose)] underline underline-offset-2"
              >
                Sign in
              </Link>{" "}
              to save XP, placement &amp; level unlocks.
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--cv-muted)]">
              <Brain className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
              Current Standing:{" "}
              <span className="font-semibold text-[var(--cv-text)]">
                {profile?.experience_level ?? "Beginner"}
              </span>
            </p>
          )}
        </div>
      </motion.section>

      {/* Editorial World Cards Grid */}
      <section className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {baseList.map((world, idx) => {
          const completedSet = getCompletedLevelsSet(progressRows, world.slug);
          const worldState =
            worldStates.find((state) => state.world_slug === world.slug) ?? null;
          const unlockedUpTo = computeUnlockedUpToLevel(completedSet, worldState);
          const playableCount = world.levels.length;
          const roadmapPct = Math.round(
            (completedSet.size / world.totalLevels) * 100
          );
          const unlocked = isWorldUnlocked(
            world,
            userXp,
            profile?.experience_level
          );

          return (
            <motion.article
              key={world.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.02, 0.2) }}
              className={`group flex flex-col justify-between border bg-[var(--cv-surface)] p-6 transition-colors duration-200 ${
                unlocked
                  ? "border-[var(--cv-border)] hover:border-[var(--cv-border-strong)]"
                  : "border-[var(--cv-border)] opacity-85"
              }`}
            >
              <div>
                {/* Emblem + Status row */}
                <div className="flex items-start justify-between gap-3">
                  <WorldEmblem slug={world.slug} size="md" />

                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                        unlocked
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-amber-200 bg-amber-50 text-amber-800"
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Unlock className="h-3 w-3" />
                          Unlocked
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" />
                          Locked
                        </>
                      )}
                    </span>

                    <span
                      className={`border px-2.5 py-0.5 text-[10px] font-medium ${CATEGORY_BADGES[world.category]}`}
                    >
                      {world.category}
                    </span>
                  </div>
                </div>

                {/* Title & description */}
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--cv-rose)]">
                  {world.realmTag}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-normal text-[var(--cv-text)]">
                  {world.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--cv-muted)]">
                  {world.shortDescription}
                </p>

                {/* All 3 Unified Difficulty Stages */}
                <div className="mt-4 grid grid-cols-3 gap-1.5">
                  {world.stages.map((st) => {
                    const stStats = getStageProgress(
                      st,
                      completedSet,
                      unlockedUpTo
                    );
                    return (
                      <div
                        key={st.stage}
                        className={`border px-2 py-1.5 text-center font-mono ${
                          stStats.isCompleted
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : stStats.isUnlocked
                              ? "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                              : "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)]"
                        }`}
                      >
                        <p className="text-[10px] font-semibold">{st.stage}</p>
                        <p className="text-[10px] opacity-85">
                          {stStats.completedCount}/{stStats.totalCount}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Metrics & Completion Bar */}
                <div className="mt-4 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[var(--cv-muted)]">
                      <Layers className="h-3.5 w-3.5 text-[var(--cv-sage)]" />
                      3 Stages • {world.totalLevels} Levels
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--cv-text)]">
                      {completedSet.size >= world.totalLevels && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                      )}
                      {completedSet.size}/{world.totalLevels}
                    </span>
                  </div>

                  <div className="mt-2.5 h-1 overflow-hidden bg-[var(--cv-border)]">
                    <div
                      className="h-full bg-[var(--cv-sage)] transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(completedSet.size > 0 ? 4 : 0, roadmapPct)
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--cv-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Swords className="h-3 w-3 text-[var(--cv-rose)]" />
                      {playableCount} Playable Now
                    </span>
                    {worldState?.placement_stage ? (
                      <span className="font-medium text-emerald-700">
                        Placed: {worldState.placement_stage}
                      </span>
                    ) : (
                      <span>3 Stage Bosses</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="mt-5 space-y-2">
                {unlocked ? (
                  <Link
                    href={`/worlds/${world.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
                  >
                    <span>Explore World</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-1.5 border border-amber-200 bg-amber-50 px-3 py-2 text-center font-mono text-xs text-amber-800">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {world.unlockRequirementText ??
                          `Earn ${world.minXpToUnlock} XP to unlock`}
                      </span>
                    </div>
                    <Link
                      href={`/worlds/${world.slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
                    >
                      Inspect World Map
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}

                {world.placementQuestions &&
                  world.placementQuestions.length > 0 && (
                    <Link
                      href={`/worlds/${world.slug}/placement`}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3 py-2 font-mono text-xs text-[var(--cv-muted)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
                    >
                      <Brain className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
                      Take Placement Test
                    </Link>
                  )}
              </div>
            </motion.article>
          );
        })}
      </section>
    </div>
  );
}
