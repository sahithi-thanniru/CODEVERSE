"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  FlaskConical,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
  Star,
  Swords,
  Target,
  Unlock,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { WorldEmblem } from "@/components/worlds/WorldEmblem";
import {
  computeUnlockedUpToLevel,
  getCompletedLevelsSet,
  getLevelFromWorld,
  getStageProgress,
  isLevelUnlocked,
  isWorldUnlocked,
} from "@/data/worlds";
import { buildAdaptiveLearningProfile } from "@/lib/ai/learning-engine";
import type { AdaptiveWorldGuidance } from "@/lib/ai/recommendation-engine";
import type { UserProfile } from "@/types/profile";
import type {
  DifficultyStage,
  LevelDifficulty,
  TopicTelemetryRow,
  UserLevelProgress,
  UserWorldState,
  WorldDefinition,
} from "@/types/worlds";

interface WorldMapViewProps {
  world: WorldDefinition;
  isAuthenticated: boolean;
  profile: UserProfile | null;
  progressRows: UserLevelProgress[];
  worldState?: UserWorldState | null;
  telemetryRows?: TopicTelemetryRow[];
  adaptiveGuidance?: AdaptiveWorldGuidance | null;
}

const LEVEL_DIFF_STYLES: Record<LevelDifficulty, string> = {
  Easy: "border-cyan-400/30 bg-cyan-400/10 text-cyan-200",
  Medium: "border-purple-400/30 bg-purple-500/12 text-purple-200",
  Hard: "border-indigo-400/35 bg-indigo-500/15 text-indigo-200",
  "Boss Tier": "border-amber-400/40 bg-amber-500/15 text-amber-200",
};

const PACE_LABELS = {
  review: {
    label: "Review Mode",
    cls: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  },
  standard: {
    label: "Standard Pace",
    cls: "border-cyan-400/35 bg-cyan-500/12 text-cyan-200",
  },
  accelerated: {
    label: "Accelerated",
    cls: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  },
};

export function WorldMapView({
  world,
  isAuthenticated,
  profile,
  progressRows,
  worldState = null,
  telemetryRows = [],
  adaptiveGuidance = null,
}: WorldMapViewProps) {
  const prefersReduced = useReducedMotion();
  const userXp = profile?.xp ?? 0;
  const worldUnlocked = isWorldUnlocked(
    world,
    userXp,
    profile?.experience_level
  );
  const completedLevels = useMemo(
    () => getCompletedLevelsSet(progressRows, world.slug),
    [progressRows, world.slug]
  );
  const unlockedUpToLevel = useMemo(
    () => computeUnlockedUpToLevel(completedLevels, worldState),
    [completedLevels, worldState]
  );
  const completionPct = Math.round(
    (completedLevels.size / world.totalLevels) * 100
  );

  // Pick initial stage: highest unlocked stage (fallback Beginner)
  const initialStage: DifficultyStage = useMemo(() => {
    const matched = [...world.stages]
      .reverse()
      .find((s) => unlockedUpToLevel >= s.startLevel);
    return matched?.stage ?? world.stages[0]?.stage ?? "Beginner";
  }, [world.stages, unlockedUpToLevel]);

  const [selectedStage, setSelectedStage] =
    useState<DifficultyStage>(initialStage);

  const activeStageObj = useMemo(
    () =>
      world.stages.find((s) => s.stage === selectedStage) ?? world.stages[0],
    [world.stages, selectedStage]
  );

  const [selectedChapterNumber, setSelectedChapterNumber] = useState<number>(
    activeStageObj?.chapters[0]?.chapterNumber ?? 1
  );

  const activeChapter = useMemo(() => {
    if (!activeStageObj) return null;
    return (
      activeStageObj.chapters.find(
        (ch) => ch.chapterNumber === selectedChapterNumber
      ) ?? activeStageObj.chapters[0]
    );
  }, [activeStageObj, selectedChapterNumber]);

  const worldTelemetry = useMemo(
    () => telemetryRows.filter((row) => row.world_slug === world.slug),
    [telemetryRows, world.slug]
  );

  const aiProfile = useMemo(
    () =>
      buildAdaptiveLearningProfile({
        telemetry: worldTelemetry,
        levels: world.levels,
        completedLevels,
        currentStage: selectedStage,
      }),
    [worldTelemetry, world.levels, completedLevels, selectedStage]
  );

  const handleSelectStage = (stage: DifficultyStage) => {
    setSelectedStage(stage);
    const stageObj = world.stages.find((s) => s.stage === stage);
    if (stageObj?.chapters[0]) {
      setSelectedChapterNumber(stageObj.chapters[0].chapterNumber);
    }
  };

  const chapterLevels = useMemo(() => {
    if (!activeChapter) return [];
    const items: number[] = [];
    for (
      let lvl = activeChapter.startLevel;
      lvl <= activeChapter.endLevel;
      lvl += 1
    ) {
      items.push(lvl);
    }
    return items;
  }, [activeChapter]);

  const earnedBadges = worldState?.unlocked_badges ?? [];
  const hasPlacementQuiz = Boolean(world.placementQuestions?.length);
  const paceBadge = PACE_LABELS[aiProfile.pace];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/worlds"
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#0b1128]/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to World Explorer
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          {hasPlacementQuiz && (
            <Link
              href={`/worlds/${world.slug}/placement`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3.5 py-2 font-mono text-xs font-semibold text-purple-200 transition-colors hover:border-purple-300/70 hover:bg-purple-500/25"
            >
              <Brain className="h-3.5 w-3.5 text-cyan-300" />
              Placement Test
            </Link>
          )}

          {!isAuthenticated && (
            <Link
              href="/login"
              className="text-xs font-semibold text-cyan-300 underline underline-offset-2 hover:text-cyan-200"
            >
              Login to save progress &amp; XP
            </Link>
          )}
        </div>
      </div>

      {/* World Overview Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="card-surface relative overflow-hidden rounded-3xl border border-white/12 p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.16),transparent_55%),radial-gradient(circle_at_15%_85%,rgba(168,85,247,0.18),transparent_55%)]"
        />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <WorldEmblem slug={world.slug} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-purple-300">
                  {world.category} • {world.realmTag}
                </span>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                  {world.levels.length} Playable Levels • {world.totalLevels}-Level Roadmap
                </span>
              </div>
              <h1 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
                {world.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                {world.shortDescription}
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4 lg:min-w-[250px]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400">Roadmap Mastery</span>
              <span className="font-mono font-bold text-cyan-300">
                {completedLevels.size}/{world.totalLevels} ({completionPct}%)
              </span>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-500"
                style={{
                  width: `${Math.max(completedLevels.size > 0 ? 4 : 0, completionPct)}%`,
                }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-slate-400">
              <span>Unlocked up to</span>
              <span className="font-semibold text-emerald-300">
                Level {unlockedUpToLevel}
              </span>
            </div>
          </div>
        </div>

        {/* Earned Stage Milestone Badges */}
        {earnedBadges.length > 0 && (
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-200">
              <Award className="h-4 w-4 text-amber-300" />
              Stage Milestone Badges:
            </span>
            {earnedBadges.map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-amber-200"
              >
                {badge}
              </span>
            ))}
          </div>
        )}

        {/* Placement Notice for Experienced Onboarding Users */}
        {hasPlacementQuiz &&
          profile?.experience_level &&
          profile.experience_level !== "Beginner" &&
          !worldState?.placement_stage && (
            <div className="relative z-10 mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-purple-400/35 bg-purple-500/12 px-4 py-3.5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3 text-sm text-purple-100">
                <Compass className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                <span>
                  Your onboarding level is{" "}
                  <strong className="text-white">
                    {profile.experience_level}
                  </strong>
                  . Take the placement test to unlock your starting stage right
                  away—you can always revisit Beginner lessons later.
                </span>
              </div>
              <Link
                href={`/worlds/${world.slug}/placement`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-3.5 py-2 font-mono text-xs font-semibold text-white"
              >
                Start Placement
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

        {!worldUnlocked && (
          <div className="relative z-10 mt-5 flex items-center gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/12 px-4 py-3 text-sm text-amber-200">
            <Lock className="h-4 w-4 shrink-0" />
            <span>
              This realm is currently locked.{" "}
              {world.unlockRequirementText ??
                `Reach ${world.minXpToUnlock} XP in earlier worlds to unlock all levels.`}
            </span>
          </div>
        )}
      </motion.section>

      {/* Adaptive Learning Engine Panel (advisory only — never locks open curriculum) */}
      <motion.section
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.35 }}
        aria-label="Adaptive AI Learning Guidance"
        className="mt-6 rounded-3xl border border-cyan-400/20 bg-[#080d22]/90 p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Adaptive Learning Path &amp; Pace
                </h2>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${paceBadge.cls}`}
                >
                  {adaptiveGuidance
                    ? `Suggested: ${adaptiveGuidance.difficulty.suggestedDifficulty}`
                    : paceBadge.label}
                </span>
                {adaptiveGuidance && (
                  <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-purple-200">
                    Stage: {adaptiveGuidance.learningPath.recommendedStage}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {adaptiveGuidance
                  ? adaptiveGuidance.difficulty.rationale
                  : aiProfile.summaryMessage}
              </p>
            </div>
          </div>

          {adaptiveGuidance?.learningPath.recommendedNextLevelNumber && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const recStage = adaptiveGuidance.learningPath.recommendedStage;
                  setSelectedStage(recStage);
                  setSelectedChapterNumber(
                    adaptiveGuidance.learningPath.recommendedChapterNumber
                  );
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-[11px] font-semibold text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-cyan-200"
              >
                <Target className="h-3.5 w-3.5 text-cyan-300" />
                Focus Ch.{adaptiveGuidance.learningPath.recommendedChapterNumber}
              </button>
              <Link
                href={`/worlds/${world.slug}/level/${adaptiveGuidance.learningPath.recommendedNextLevelNumber}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-3.5 py-2 font-mono text-[11px] font-semibold text-white transition-all hover:brightness-110"
              >
                <span>
                  Next: Lvl {adaptiveGuidance.learningPath.recommendedNextLevelNumber}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {adaptiveGuidance ? (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {/* Recommended Next Chapter & Milestones */}
            <div className="rounded-2xl border border-white/10 bg-[#050816]/85 p-4">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                <Compass className="h-3.5 w-3.5" />
                Recommended Next Chapter
              </p>
              <p className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-white">
                Chapter {adaptiveGuidance.learningPath.recommendedChapterNumber}:{" "}
                {adaptiveGuidance.learningPath.recommendedChapterTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {adaptiveGuidance.learningPath.whyThisChapter}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px] text-slate-300">
                {adaptiveGuidance.learningPath.milestoneTracking
                  .nextChapterTestLevel !== null && (
                  <span className="rounded-md border border-purple-400/30 bg-purple-500/10 px-2 py-0.5 text-purple-200">
                    Next Test: Lvl{" "}
                    {
                      adaptiveGuidance.learningPath.milestoneTracking
                        .nextChapterTestLevel
                    }
                  </span>
                )}
                {adaptiveGuidance.learningPath.milestoneTracking
                  .nextStageBossLevel !== null && (
                  <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-amber-200">
                    Stage Boss: Lvl{" "}
                    {
                      adaptiveGuidance.learningPath.milestoneTracking
                        .nextStageBossLevel
                    }
                  </span>
                )}
              </div>
            </div>

            {/* Prerequisites & Contextual Feedback */}
            <div className="rounded-2xl border border-white/10 bg-[#050816]/85 p-4">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-purple-300">
                <Sparkles className="h-3.5 w-3.5" />
                Adaptive Feedback &amp; Prerequisites
              </p>
              <div className="mt-2 space-y-2">
                {adaptiveGuidance.contextualMessages.slice(0, 2).map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2"
                  >
                    <p className="text-xs font-semibold text-white">{msg.text}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                      {msg.evidence}
                    </p>
                  </div>
                ))}
                {adaptiveGuidance.learningPath.missingPrerequisites.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {adaptiveGuidance.learningPath.missingPrerequisites.map(
                      (pre) =>
                        pre.targetLevelNumber ? (
                          <Link
                            key={pre.prerequisiteTopic}
                            href={`/worlds/${world.slug}/level/${pre.targetLevelNumber}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
                          >
                            Prereq: {pre.prerequisiteTopic} (Lvl{" "}
                            {pre.targetLevelNumber})
                          </Link>
                        ) : (
                          <span
                            key={pre.prerequisiteTopic}
                            className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-slate-300"
                          >
                            Prereq: {pre.prerequisiteTopic}
                          </span>
                        )
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Revision Queue */}
            <div className="rounded-2xl border border-white/10 bg-[#050816]/85 p-4">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                <RefreshCw className="h-3.5 w-3.5" />
                Topics to Revise
              </p>
              {adaptiveGuidance.revisionQueue.length > 0 ? (
                <div className="mt-2 space-y-2">
                  {adaptiveGuidance.revisionQueue.slice(0, 2).map((rev) => (
                    <div
                      key={rev.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-500/8 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-amber-100">
                          {rev.topic}
                        </p>
                        <p className="truncate font-mono text-[10px] text-amber-200/75">
                          {rev.accuracyPct}% acc • {rev.reasons[0] ?? "Review"}
                        </p>
                      </div>
                      {rev.targetLevelNumber && (
                        <Link
                          href={`/worlds/${world.slug}/level/${rev.targetLevelNumber}`}
                          className="shrink-0 rounded-lg border border-amber-300/40 bg-amber-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-100 hover:bg-amber-500/25"
                        >
                          Revise
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  No urgent revision topics flagged in {world.name}. All unlocked levels and chapters remain freely accessible for exploration.
                </p>
              )}
            </div>
          </div>
        ) : (
          aiProfile.weakTopics.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {aiProfile.weakTopics.map((topic) => (
                <span
                  key={topic.topic}
                  className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-200"
                >
                  Focus: {topic.topic} ({topic.accuracyPct}%)
                </span>
              ))}
            </div>
          )
        )}
      </motion.section>

      {/* 3 Unified Difficulty Stages Progression Zone Tabs */}
      <section className="mt-8" aria-label="Difficulty Stages">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
            3 Difficulty Progression Zones (Beginner · Intermediate · Advanced)
          </h2>
          <span className="font-mono text-xs text-slate-400">
            50 Levels per Stage • 5 Chapters × 10 Levels
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {world.stages.map((stage) => {
            const stats = getStageProgress(
              stage,
              completedLevels,
              unlockedUpToLevel
            );
            const isSelected = stage.stage === activeStageObj?.stage;

            return (
              <button
                key={stage.stage}
                type="button"
                onClick={() => handleSelectStage(stage.stage)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-cyan-400/60 bg-gradient-to-br from-[#0e193d] to-[#17113b] shadow-[0_0_28px_-10px_rgba(34,211,238,0.6)]"
                    : "border-white/10 bg-[#080d22]/85 hover:border-purple-400/45"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-purple-300">
                    Stage {stage.stageIndex}
                  </span>
                  {stats.isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  ) : stats.isUnlocked ? (
                    <Unlock className="h-3.5 w-3.5 text-cyan-300" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-500" />
                  )}
                </div>

                <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                  {stage.stage}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  Lvls {stage.startLevel}–{stage.endLevel}
                </p>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400"
                    style={{ width: `${stats.percentage}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[10px] text-slate-300">
                  {stats.completedCount}/{stats.totalCount} cleared
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Stage Summary & 5 Chapters Selector */}
      {activeStageObj && (
        <section className="mt-8 rounded-3xl border border-white/12 bg-[#070c20]/90 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">
                Zone {activeStageObj.stageIndex}: {activeStageObj.stage} Stage (Levels{" "}
                {activeStageObj.startLevel}–{activeStageObj.endLevel})
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white sm:text-2xl">
                {activeStageObj.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {activeStageObj.description}
              </p>
            </div>

            <div className="shrink-0 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-200">
                <Crown className="h-3.5 w-3.5 text-amber-300" />
                Stage {activeStageObj.stageIndex} Boss (Lvl{" "}
                {activeStageObj.endLevel})
              </p>
              <p className="mt-1 font-semibold text-white">
                {activeStageObj.bossName}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-amber-100/80">
                Badge: {activeStageObj.milestoneBadge} • Bonus Coins
              </p>
            </div>
          </div>

          {/* 5 Chapter Cards inside Active Stage */}
          <div className="mt-5 grid gap-3 md:grid-cols-5">
            {activeStageObj.chapters.map((chapter) => {
              const isSelected =
                chapter.chapterNumber === activeChapter?.chapterNumber;
              let chapterCleared = 0;
              for (let l = chapter.startLevel; l <= chapter.endLevel; l += 1) {
                if (completedLevels.has(l)) chapterCleared += 1;
              }

              return (
                <button
                  key={chapter.chapterNumber}
                  type="button"
                  onClick={() =>
                    setSelectedChapterNumber(chapter.chapterNumber)
                  }
                  className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-purple-400/60 bg-purple-500/15 shadow-[0_0_20px_-8px_rgba(168,85,247,0.65)]"
                      : "border-white/10 bg-[#050816]/80 hover:border-cyan-400/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] font-bold uppercase text-cyan-300">
                      Ch {chapter.chapterNumber}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold ${
                        chapter.isPlayable
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-white/10 text-slate-400"
                      }`}
                    >
                      {chapter.isPlayable ? "Playable" : "Roadmap"}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs font-bold text-white">
                    {chapter.title}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-slate-400">
                    Lvls {chapter.startLevel}–{chapter.endLevel} •{" "}
                    {chapterCleared}/10
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Selected Chapter 10-Level Map */}
      {activeChapter && (
        <section
          aria-label="Chapter Level Progression Map"
          className="relative mt-10"
        >
          <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#080d22]/85 p-5 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-purple-300">
                Chapter {activeChapter.chapterNumber} •{" "}
                {activeChapter.stage} Stage (Levels {activeChapter.startLevel}–
                {activeChapter.endLevel})
              </span>
              <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                {activeChapter.title}
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                {activeChapter.summary}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:max-w-xs sm:justify-end">
              {activeChapter.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-md border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {!activeChapter.isPlayable && (
            <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-4 text-xs text-cyan-100 sm:flex-row sm:items-center">
              <span>
                <strong>Curriculum Roadmap Preview:</strong> This chapter&apos;s
                topics, Chapter Test, and Stage Boss milestone are mapped out
                below while full interactive missions for this tier are unlocked
                progressively.
              </span>
              {world.levels[0] && (
                <Link
                  href={`/worlds/${world.slug}/level/${world.levels[0].levelNumber}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-cyan-300/40 bg-cyan-500/20 px-3 py-2 font-mono font-semibold text-cyan-100 hover:bg-cyan-500/30"
                >
                  Jump to Level {world.levels[0].levelNumber}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}

          {/* Vertical glowing conduit spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-6 top-44 w-0.5 bg-gradient-to-b from-cyan-400/50 via-purple-500/50 to-indigo-500/30 md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-6">
            {chapterLevels.map((lvlNum, index) => {
              const level = getLevelFromWorld(world, lvlNum);
              const isCompleted = completedLevels.has(lvlNum);
              const isUnlocked = isLevelUnlocked(
                lvlNum,
                completedLevels,
                worldUnlocked,
                unlockedUpToLevel
              );
              const isRightSide = index % 2 === 1;
              const isChapterTest = lvlNum % 10 === 0 && lvlNum % 50 !== 0;
              const isStageBoss = lvlNum % 50 === 0;

              const nodeTopic =
                activeChapter.topics[index % activeChapter.topics.length] ??
                activeChapter.title;

              return (
                <motion.div
                  key={lvlNum}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.02 * index }}
                  className={`relative flex items-center gap-4 md:gap-8 ${
                    isRightSide ? "md:flex-row-reverse" : "md:flex-row"
                  }`}
                >
                  {/* Node Circle Indicator */}
                  <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center md:absolute md:left-1/2 md:-translate-x-1/2">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 font-mono text-sm font-bold transition-all ${
                        isCompleted
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200 shadow-[0_0_24px_-4px_rgba(52,211,153,0.7)]"
                          : isStageBoss
                            ? "border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_26px_-4px_rgba(251,191,36,0.75)]"
                            : isChapterTest
                              ? "border-purple-400 bg-purple-500/20 text-purple-200 shadow-[0_0_24px_-4px_rgba(168,85,247,0.75)]"
                              : isUnlocked && level
                                ? "border-cyan-400 bg-[#0b1433] text-cyan-200 shadow-[0_0_26px_-4px_rgba(34,211,238,0.8)]"
                                : "border-white/15 bg-[#070b1c] text-slate-500"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                      ) : isStageBoss ? (
                        <Crown className="h-5 w-5 text-amber-300" />
                      ) : isChapterTest ? (
                        <FlaskConical className="h-5 w-5 text-purple-300" />
                      ) : isUnlocked && level ? (
                        <span>{String(lvlNum).padStart(2, "0")}</span>
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </div>
                  </div>

                  {/* Level Card */}
                  <div
                    className={`w-full md:w-[calc(50%-2.5rem)] ${
                      isRightSide ? "md:mr-auto" : "md:ml-0"
                    }`}
                  >
                    {level ? (
                      <article
                        className={`card-surface rounded-2xl border p-5 transition-all duration-300 ${
                          isCompleted
                            ? "border-emerald-400/35 hover:border-emerald-400/60"
                            : isStageBoss
                              ? "border-amber-400/45 shadow-[0_18px_48px_-24px_rgba(251,191,36,0.4)] hover:-translate-y-0.5"
                              : isChapterTest
                                ? "border-purple-400/45 shadow-[0_18px_48px_-24px_rgba(168,85,247,0.45)] hover:-translate-y-0.5"
                                : isUnlocked
                                  ? "border-cyan-400/40 shadow-[0_18px_48px_-24px_rgba(34,211,238,0.5)] hover:-translate-y-0.5 hover:border-cyan-300/70"
                                  : "border-white/8 opacity-65"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                              Level {level.levelNumber}
                            </span>
                            {isStageBoss && (
                              <span className="rounded-full border border-amber-400/45 bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                                MAJOR BOSS
                              </span>
                            )}
                            {isChapterTest && (
                              <span className="rounded-full border border-purple-400/45 bg-purple-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-purple-200">
                                CHAPTER TEST
                              </span>
                            )}
                            <span
                              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${LEVEL_DIFF_STYLES[level.difficulty]}`}
                            >
                              {level.difficulty}
                            </span>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${
                              isCompleted
                                ? "text-emerald-300"
                                : isUnlocked
                                  ? "text-cyan-300"
                                  : "text-slate-500"
                            }`}
                          >
                            {isCompleted ? (
                              <>
                                <Star className="h-3.5 w-3.5 fill-current" />
                                Completed
                              </>
                            ) : isUnlocked ? (
                              "Unlocked"
                            ) : (
                              "Locked"
                            )}
                          </span>
                        </div>

                        <h4 className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                          {level.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300/90">
                          {level.subtitle}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {level.concepts.map((concept) => (
                            <span
                              key={concept}
                              className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                            >
                              {concept}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                            <span className="inline-flex items-center gap-1 text-cyan-300">
                              <Sparkles className="h-3.5 w-3.5" />+
                              {level.xpReward} XP
                            </span>
                            <span className="inline-flex items-center gap-1 text-purple-300">
                              <Coins className="h-3.5 w-3.5" />+
                              {level.coinReward}
                              {isStageBoss ? "+Bonus" : ""}
                            </span>
                            <span className="inline-flex items-center gap-1 text-amber-200/90">
                              <Swords className="h-3.5 w-3.5" />
                              {level.bossName}
                            </span>
                          </div>

                          {isUnlocked ? (
                            <Link
                              href={`/worlds/${world.slug}/level/${level.levelNumber}`}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                                isCompleted
                                  ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                                  : isStageBoss
                                    ? "border border-amber-300/50 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-white shadow-[0_0_20px_-6px_rgba(251,191,36,0.65)] hover:brightness-110"
                                    : "border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-[0_0_20px_-6px_rgba(34,211,238,0.6)] hover:brightness-110"
                              }`}
                            >
                              <Play className="h-3 w-3 fill-current" />
                              <span>
                                {isCompleted
                                  ? "Revisit Lesson"
                                  : isStageBoss
                                    ? "Fight Boss"
                                    : isChapterTest
                                      ? "Take Chapter Test"
                                      : "Start Level"}
                              </span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                              <Lock className="h-3 w-3" />
                              Clear Lvl {level.levelNumber - 1}
                            </span>
                          )}
                        </div>
                      </article>
                    ) : (
                      /* Roadmap Preview Node (non-authored future chapter/stage) */
                      <article className="rounded-2xl border border-white/10 bg-[#070b1c]/80 p-4 opacity-85">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
                            Level {lvlNum}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                              isStageBoss
                                ? "border-amber-400/35 bg-amber-500/12 text-amber-200"
                                : isChapterTest
                                  ? "border-purple-400/35 bg-purple-500/12 text-purple-200"
                                  : "border-white/10 bg-white/5 text-slate-400"
                            }`}
                          >
                            {isStageBoss
                              ? `Stage Boss: ${activeStageObj?.bossName ?? "Guardian"}`
                              : isChapterTest
                                ? activeChapter.chapterTestTitle
                                : "Roadmap Planned"}
                          </span>
                        </div>
                        <h4 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-slate-200">
                          {isStageBoss
                            ? `${activeStageObj?.stage} Stage Final Boss`
                            : isChapterTest
                              ? `Chapter ${activeChapter.chapterNumber} Assessment`
                              : nodeTopic}
                        </h4>
                        <p className="mt-1 text-xs text-slate-400">
                          Part of the {world.name} {activeChapter.stage}{" "}
                          curriculum track ({activeChapter.title}).
                        </p>
                      </article>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
