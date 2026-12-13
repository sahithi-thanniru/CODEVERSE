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
  Programming: "border-cyan-400/35 bg-cyan-400/12 text-cyan-200",
  "Web Development": "border-teal-400/35 bg-teal-400/12 text-teal-200",
  Databases: "border-indigo-400/35 bg-indigo-500/18 text-indigo-200",
  "Computer Science": "border-purple-400/35 bg-purple-500/15 text-purple-200",
  "Advanced Technology": "border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-200",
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

  // Include legacy realms only if the user already has saved progress there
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
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">
              World progress table not detected yet.
            </p>
            <p className="mt-1 text-xs text-amber-100/85">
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
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/10 p-4 text-sm text-cyan-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
          <div>
            <p className="font-semibold">
              Multi-world curriculum tables need migration update.
            </p>
            <p className="mt-1 text-xs text-cyan-100/85">
              Run{" "}
              <code>supabase/migrations/004_leaderboard_and_curriculum_upgrade.sql</code>{" "}
              in your Supabase SQL Editor to enable 24-world progression, placement stages, and leaderboard stats.
            </p>
          </div>
        </div>
      )}

      {/* Hero Explorer Header */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="card-surface relative overflow-hidden rounded-3xl border border-white/12 p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_90%_10%,rgba(34,211,238,0.16),transparent_60%),radial-gradient(ellipse_50%_50%_at_10%_90%,rgba(168,85,247,0.18),transparent_60%)]"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
              <Compass className="h-3.5 w-3.5" />
              World Explorer • {CODING_WORLDS_LIST.length} Coding Realms
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Beginner, Intermediate &amp; Advanced in Every World
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              Every language and technology realm follows one unified 3-stage
              progression (Beginner, Intermediate, Advanced — 150 levels per
              world), with independent per-world progress, assessments every 10
              levels, and Major Stage Bosses every 50 levels.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-[360px]">
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/85 px-4 py-3 text-center">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Realms / Lvls
              </p>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                {CODING_WORLDS_LIST.length} / {totalRoadmapLevels}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/85 px-4 py-3 text-center">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Cleared
              </p>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-cyan-300">
                {totalLevelsCompleted}/{totalPlayableCampaign}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/85 px-4 py-3 text-center">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Your XP
              </p>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-purple-300">
                {userXp}
              </p>
            </div>
          </div>
        </div>

        {/* Category filter pills + guest CTA */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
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
                className={`rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold transition-all cursor-pointer ${
                  filter === tab
                    ? "border border-cyan-400/50 bg-cyan-400/15 text-cyan-200 shadow-[0_0_18px_-6px_rgba(34,211,238,0.55)]"
                    : "border border-white/10 bg-[#070b1d]/80 text-slate-400 hover:border-purple-400/40 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {!isAuthenticated ? (
            <p className="text-xs text-slate-300">
              Previewing as guest —{" "}
              <Link
                href="/login"
                className="font-semibold text-cyan-300 underline underline-offset-2"
              >
                Sign in
              </Link>{" "}
              to save XP, placement &amp; level unlocks.
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300">
              <Brain className="h-3.5 w-3.5 text-cyan-300" />
              Profile Rank:{" "}
              <span className="font-semibold text-white">
                {profile?.experience_level ?? "Beginner"}
              </span>
            </p>
          )}
        </div>
      </motion.section>

      {/* World Cards Grid */}
      <section className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.025, 0.3) }}
              className={`card-surface group flex flex-col justify-between rounded-3xl border p-6 transition-all duration-300 ${
                unlocked
                  ? "border-white/12 hover:-translate-y-1 hover:border-cyan-400/45 hover:shadow-[0_24px_60px_-24px_rgba(34,211,238,0.4)]"
                  : "border-white/8 opacity-90"
              }`}
            >
              <div>
                {/* Emblem + Status row */}
                <div className="flex items-start justify-between gap-3">
                  <WorldEmblem slug={world.slug} size="md" />

                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                        unlocked
                          ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-200"
                          : "border-amber-400/35 bg-amber-400/10 text-amber-200"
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
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${CATEGORY_BADGES[world.category]}`}
                    >
                      {world.category}
                    </span>
                  </div>
                </div>

                {/* Title & description */}
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-purple-300">
                  {world.realmTag}
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                  {world.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300/90">
                  {world.shortDescription}
                </p>

                {/* All 3 Unified Difficulty Stages (always visible on every world card) */}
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
                        className={`rounded-xl border px-2 py-1.5 text-center font-mono ${
                          stStats.isCompleted
                            ? "border-emerald-400/40 bg-emerald-500/12 text-emerald-200"
                            : stStats.isUnlocked
                              ? "border-cyan-400/30 bg-cyan-500/10 text-cyan-200"
                              : "border-white/10 bg-[#050918]/80 text-slate-400"
                        }`}
                      >
                        <p className="text-[10px] font-bold">{st.stage}</p>
                        <p className="text-[10px] opacity-85">
                          {stStats.completedCount}/{stStats.totalCount}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Metrics & Completion Bar */}
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#060a1b]/85 p-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono text-slate-300">
                      <Layers className="h-3.5 w-3.5 text-purple-300" />
                      3 Stages • {world.totalLevels} Levels
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-cyan-300">
                      {completedSet.size >= world.totalLevels && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                      )}
                      {completedSet.size}/{world.totalLevels}
                    </span>
                  </div>

                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(completedSet.size > 0 ? 4 : 0, roadmapPct)
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Swords className="h-3 w-3 text-cyan-300" />
                      {playableCount} Playable Now
                    </span>
                    {worldState?.placement_stage ? (
                      <span className="text-emerald-300">
                        Placed: {worldState.placement_stage}
                      </span>
                    ) : (
                      <span>3 Stage Bosses</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="mt-5 space-y-2.5">
                {unlocked ? (
                  <Link
                    href={`/worlds/${world.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.5)] transition-all hover:brightness-110"
                  >
                    <span>Explore World</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-center font-mono text-xs text-amber-200">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {world.unlockRequirementText ??
                          `Earn ${world.minXpToUnlock} XP to unlock`}
                      </span>
                    </div>
                    <Link
                      href={`/worlds/${world.slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#0a1026] px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:border-purple-400/45 hover:text-white"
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
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#060a1b]/80 px-3 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
                    >
                      <Brain className="h-3.5 w-3.5 text-purple-300" />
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
