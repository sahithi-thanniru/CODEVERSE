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
  Easy: "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]",
  Medium: "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]",
  Hard: "border-stone-300 bg-stone-100 text-stone-800",
  "Boss Tier": "border-amber-200 bg-amber-50 text-amber-800",
};

const PACE_LABELS = {
  review: {
    label: "Review Mode",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
  },
  standard: {
    label: "Standard Pace",
    cls: "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]",
  },
  accelerated: {
    label: "Accelerated",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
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
          className="inline-flex items-center gap-2 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3.5 py-2 text-xs font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to World Explorer
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          {hasPlacementQuiz && (
            <Link
              href={`/worlds/${world.slug}/placement`}
              className="inline-flex items-center gap-1.5 rounded-xs border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--cv-rose)] transition-colors hover:border-[var(--cv-rose)]"
            >
              <Brain className="h-3.5 w-3.5" />
              Placement Test
            </Link>
          )}

          {!isAuthenticated && (
            <Link
              href="/login"
              className="text-xs font-semibold text-[var(--cv-rose)] underline underline-offset-2"
            >
              Login to save progress &amp; XP
            </Link>
          )}
        </div>
      </div>

      {/* World Overview Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <WorldEmblem slug={world.slug} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--cv-rose)]">
                  {world.category} • {world.realmTag}
                </span>
                <span className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--cv-muted)]">
                  {world.levels.length} Playable Levels • {world.totalLevels}-Level Roadmap
                </span>
              </div>
              <h1 className="mt-1.5 font-serif text-2xl font-normal text-[var(--cv-text)] sm:text-3xl">
                {world.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--cv-muted)]">
                {world.shortDescription}
              </p>
            </div>
          </div>

          <div className="shrink-0 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4 lg:min-w-[250px]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[var(--cv-muted)]">Roadmap Mastery</span>
              <span className="font-mono font-semibold text-[var(--cv-text)]">
                {completedLevels.size}/{world.totalLevels} ({completionPct}%)
              </span>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden bg-[var(--cv-border)]">
              <div
                className="h-full bg-[var(--cv-sage)] transition-all duration-500"
                style={{
                  width: `${Math.max(completedLevels.size > 0 ? 4 : 0, completionPct)}%`,
                }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[var(--cv-muted)]">
              <span>Unlocked up to</span>
              <span className="font-semibold text-emerald-700">
                Level {unlockedUpToLevel}
              </span>
            </div>
          </div>
        </div>

        {/* Earned Stage Milestone Badges */}
        {earnedBadges.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--cv-border)] pt-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-800">
              <Award className="h-4 w-4 text-amber-700" />
              Stage Milestone Badges:
            </span>
            {earnedBadges.map((badge) => (
              <span
                key={badge}
                className="border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[11px] font-semibold text-amber-800"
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
            <div className="mt-5 flex flex-col justify-between gap-3 border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-4 py-3.5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3 text-sm text-[var(--cv-text)]">
                <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cv-rose)]" />
                <span>
                  Your onboarding level is{" "}
                  <strong>{profile.experience_level}</strong>
                  . Take the placement test to unlock your starting stage right
                  away—you can always revisit Beginner lessons later.
                </span>
              </div>
              <Link
                href={`/worlds/${world.slug}/placement`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-3.5 py-2 font-mono text-xs font-medium text-white hover:bg-[var(--cv-sage-hover)]"
              >
                Start Placement
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

        {!worldUnlocked && (
          <div className="mt-5 flex items-center gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <Lock className="h-4 w-4 shrink-0" />
            <span>
              This realm is currently locked.{" "}
              {world.unlockRequirementText ??
                `Reach ${world.minXpToUnlock} XP in earlier worlds to unlock all levels.`}
            </span>
          </div>
        )}
      </motion.section>

      {/* Adaptive Learning Engine Panel */}
      <motion.section
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.3 }}
        aria-label="Adaptive AI Learning Guidance"
        className="mt-6 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--cv-border)] pb-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-rose)]">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--cv-text)]">
                  Adaptive Learning Path &amp; Pace
                </h2>
                <span
                  className={`border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${paceBadge.cls}`}
                >
                  {adaptiveGuidance
                    ? `Suggested: ${adaptiveGuidance.difficulty.suggestedDifficulty}`
                    : paceBadge.label}
                </span>
                {adaptiveGuidance && (
                  <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--cv-rose)]">
                    Stage: {adaptiveGuidance.learningPath.recommendedStage}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--cv-muted)]">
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3 py-2 font-mono text-[11px] font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)]"
              >
                <Target className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
                Focus Ch.{adaptiveGuidance.learningPath.recommendedChapterNumber}
              </button>
              <Link
                href={`/worlds/${world.slug}/level/${adaptiveGuidance.learningPath.recommendedNextLevelNumber}`}
                className="inline-flex items-center gap-1.5 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-3.5 py-2 font-mono text-[11px] font-medium text-white hover:bg-[var(--cv-sage-hover)]"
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
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--cv-sage)]">
                <Compass className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
                Recommended Next Chapter
              </p>
              <p className="mt-1.5 font-serif text-base font-normal text-[var(--cv-text)]">
                Chapter {adaptiveGuidance.learningPath.recommendedChapterNumber}:{" "}
                {adaptiveGuidance.learningPath.recommendedChapterTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--cv-muted)]">
                {adaptiveGuidance.learningPath.whyThisChapter}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px]">
                {adaptiveGuidance.learningPath.milestoneTracking
                  .nextChapterTestLevel !== null && (
                  <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-2 py-0.5 text-[var(--cv-rose)]">
                    Next Test: Lvl{" "}
                    {
                      adaptiveGuidance.learningPath.milestoneTracking
                        .nextChapterTestLevel
                    }
                  </span>
                )}
                {adaptiveGuidance.learningPath.milestoneTracking
                  .nextStageBossLevel !== null && (
                  <span className="border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800">
                    Stage Boss: Lvl{" "}
                    {
                      adaptiveGuidance.learningPath.milestoneTracking
                        .nextStageBossLevel
                    }
                  </span>
                )}
              </div>
            </div>

            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
                <Sparkles className="h-3.5 w-3.5" />
                Adaptive Feedback &amp; Prerequisites
              </p>
              <div className="mt-2 space-y-2">
                {adaptiveGuidance.contextualMessages.slice(0, 2).map((msg) => (
                  <div
                    key={msg.id}
                    className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2"
                  >
                    <p className="text-xs font-semibold text-[var(--cv-text)]">{msg.text}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[var(--cv-muted)]">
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
                            className="inline-flex items-center gap-1 border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] px-2.5 py-1 font-mono text-[10px] font-semibold text-[var(--cv-sage)] hover:border-[var(--cv-rose)]"
                          >
                            Prereq: {pre.prerequisiteTopic} (Lvl{" "}
                            {pre.targetLevelNumber})
                          </Link>
                        ) : (
                          <span
                            key={pre.prerequisiteTopic}
                            className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-2.5 py-1 font-mono text-[10px] text-[var(--cv-muted)]"
                          >
                            Prereq: {pre.prerequisiteTopic}
                          </span>
                        )
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                <RefreshCw className="h-3.5 w-3.5" />
                Topics to Revise
              </p>
              {adaptiveGuidance.revisionQueue.length > 0 ? (
                <div className="mt-2 space-y-2">
                  {adaptiveGuidance.revisionQueue.slice(0, 2).map((rev) => (
                    <div
                      key={rev.id}
                      className="flex items-center justify-between gap-2 border border-amber-200 bg-amber-50 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-amber-950">
                          {rev.topic}
                        </p>
                        <p className="truncate font-mono text-[10px] text-amber-800">
                          {rev.accuracyPct}% acc • {rev.reasons[0] ?? "Review"}
                        </p>
                      </div>
                      {rev.targetLevelNumber && (
                        <Link
                          href={`/worlds/${world.slug}/level/${rev.targetLevelNumber}`}
                          className="shrink-0 border border-amber-300 bg-[var(--cv-surface)] px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-900 hover:bg-amber-100"
                        >
                          Revise
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-[var(--cv-muted)]">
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
                  className="border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-[11px] text-amber-800"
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
          <h2 className="font-serif text-xl font-normal text-[var(--cv-text)]">
            Difficulty Stages (Beginner · Intermediate · Advanced)
          </h2>
          <span className="font-mono text-xs text-[var(--cv-muted)]">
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
                className={`cursor-pointer border p-4 text-left transition-colors ${
                  isSelected
                    ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)]"
                    : "border-[var(--cv-border)] bg-[var(--cv-surface)] hover:border-[var(--cv-rose)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
                    Stage {stage.stageIndex}
                  </span>
                  {stats.isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  ) : stats.isUnlocked ? (
                    <Unlock className="h-3.5 w-3.5 text-[var(--cv-sage)]" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-[var(--cv-muted)]" />
                  )}
                </div>

                <p className="mt-1 font-serif text-lg font-normal text-[var(--cv-text)]">
                  {stage.stage}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[var(--cv-muted)]">
                  Lvls {stage.startLevel}–{stage.endLevel}
                </p>

                <div className="mt-3 h-1.5 overflow-hidden bg-[var(--cv-border)]">
                  <div
                    className="h-full bg-[var(--cv-sage)]"
                    style={{ width: `${stats.percentage}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[10px] text-[var(--cv-muted)]">
                  {stats.completedCount}/{stats.totalCount} cleared
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Stage Summary & 5 Chapters Selector */}
      {activeStageObj && (
        <section className="mt-8 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--cv-border)] pb-5 md:flex-row md:items-center">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cv-rose)]">
                Zone {activeStageObj.stageIndex}: {activeStageObj.stage} Stage (Levels{" "}
                {activeStageObj.startLevel}–{activeStageObj.endLevel})
              </span>
              <h2 className="mt-1 font-serif text-2xl font-normal text-[var(--cv-text)]">
                {activeStageObj.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--cv-muted)] sm:text-sm">
                {activeStageObj.description}
              </p>
            </div>

            <div className="shrink-0 border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                <Crown className="h-3.5 w-3.5 text-amber-700" />
                Stage {activeStageObj.stageIndex} Boss (Lvl{" "}
                {activeStageObj.endLevel})
              </p>
              <p className="mt-1 font-semibold text-[var(--cv-text)]">
                {activeStageObj.bossName}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-amber-900">
                Badge: {activeStageObj.milestoneBadge} • Bonus Coins
              </p>
            </div>
          </div>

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
                  className={`cursor-pointer border p-3.5 text-left transition-colors ${
                    isSelected
                      ? "border-[var(--cv-sage)] bg-[var(--cv-sage)] text-white"
                      : "border-[var(--cv-border)] bg-[var(--cv-ivory)] hover:border-[var(--cv-rose)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-mono text-[10px] font-semibold uppercase ${
                        isSelected ? "text-white/85" : "text-[var(--cv-rose)]"
                      }`}
                    >
                      Ch {chapter.chapterNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 font-mono text-[9px] font-semibold ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : chapter.isPlayable
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)]"
                      }`}
                    >
                      {chapter.isPlayable ? "Playable" : "Roadmap"}
                    </span>
                  </div>
                  <p
                    className={`mt-1.5 line-clamp-2 text-xs font-semibold ${
                      isSelected ? "text-white" : "text-[var(--cv-text)]"
                    }`}
                  >
                    {chapter.title}
                  </p>
                  <p
                    className={`mt-1 font-mono text-[10px] ${
                      isSelected ? "text-white/80" : "text-[var(--cv-muted)]"
                    }`}
                  >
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
          <div className="mb-6 flex flex-col justify-between gap-3 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
                Chapter {activeChapter.chapterNumber} •{" "}
                {activeChapter.stage} Stage (Levels {activeChapter.startLevel}–
                {activeChapter.endLevel})
              </span>
              <h3 className="mt-1 font-serif text-xl font-normal text-[var(--cv-text)]">
                {activeChapter.title}
              </h3>
              <p className="mt-1 text-xs text-[var(--cv-muted)]">
                {activeChapter.summary}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:max-w-xs sm:justify-end">
              {activeChapter.topics.map((topic) => (
                <span
                  key={topic}
                  className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-2 py-0.5 font-mono text-[10px] text-[var(--cv-text)]"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {!activeChapter.isPlayable && (
            <div className="mb-6 flex flex-col justify-between gap-3 border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] p-4 text-xs text-[var(--cv-text)] sm:flex-row sm:items-center">
              <span>
                <strong>Curriculum Roadmap Preview:</strong> This chapter&apos;s
                topics, Chapter Test, and Stage Boss milestone are mapped out
                below while full interactive missions for this tier are unlocked
                progressively.
              </span>
              {world.levels[0] && (
                <Link
                  href={`/worlds/${world.slug}/level/${world.levels[0].levelNumber}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-3 py-2 font-mono font-medium text-white hover:bg-[var(--cv-sage-hover)]"
                >
                  Jump to Level {world.levels[0].levelNumber}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}

          {/* Vertical editorial guide spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-6 top-44 w-px bg-[var(--cv-border-strong)] md:left-1/2 md:-translate-x-1/2"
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
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: 0.015 * index }}
                  className={`relative flex items-center gap-4 md:gap-8 ${
                    isRightSide ? "md:flex-row-reverse" : "md:flex-row"
                  }`}
                >
                  <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center md:absolute md:left-1/2 md:-translate-x-1/2">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full border-2 font-mono text-sm font-semibold transition-colors ${
                        isCompleted
                          ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                          : isStageBoss
                            ? "border-amber-500 bg-amber-50 text-amber-800"
                            : isChapterTest
                              ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                              : isUnlocked && level
                                ? "border-[var(--cv-sage)] bg-[var(--cv-surface)] text-[var(--cv-sage)]"
                                : "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)]"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                      ) : isStageBoss ? (
                        <Crown className="h-5 w-5 text-amber-700" />
                      ) : isChapterTest ? (
                        <FlaskConical className="h-5 w-5 text-[var(--cv-rose)]" />
                      ) : isUnlocked && level ? (
                        <span>{String(lvlNum).padStart(2, "0")}</span>
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </div>
                  </div>

                  <div
                    className={`w-full md:w-[calc(50%-2.5rem)] ${
                      isRightSide ? "md:mr-auto" : "md:ml-0"
                    }`}
                  >
                    {level ? (
                      <article
                        className={`border bg-[var(--cv-surface)] p-5 transition-colors duration-200 ${
                          isCompleted
                            ? "border-emerald-200"
                            : isStageBoss
                              ? "border-amber-300"
                              : isChapterTest
                                ? "border-[var(--cv-rose-border)]"
                                : isUnlocked
                                  ? "border-[var(--cv-border)] hover:border-[var(--cv-rose)]"
                                  : "border-[var(--cv-border)] opacity-70"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-sage)]">
                              Level {level.levelNumber}
                            </span>
                            {isStageBoss && (
                              <span className="border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                                MAJOR BOSS
                              </span>
                            )}
                            {isChapterTest && (
                              <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--cv-rose)]">
                                CHAPTER TEST
                              </span>
                            )}
                            <span
                              className={`border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${LEVEL_DIFF_STYLES[level.difficulty]}`}
                            >
                              {level.difficulty}
                            </span>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${
                              isCompleted
                                ? "text-emerald-700"
                                : isUnlocked
                                  ? "text-[var(--cv-rose)]"
                                  : "text-[var(--cv-muted)]"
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

                        <h4 className="mt-2 font-serif text-lg font-normal text-[var(--cv-text)]">
                          {level.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--cv-muted)]">
                          {level.subtitle}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {level.concepts.map((concept) => (
                            <span
                              key={concept}
                              className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-2 py-0.5 font-mono text-[10px] text-[var(--cv-muted)]"
                            >
                              {concept}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cv-border)] pt-3.5">
                          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                            <span className="inline-flex items-center gap-1 text-[var(--cv-rose)]">
                              <Sparkles className="h-3.5 w-3.5" />+
                              {level.xpReward} XP
                            </span>
                            <span className="inline-flex items-center gap-1 text-amber-700">
                              <Coins className="h-3.5 w-3.5" />+
                              {level.coinReward}
                              {isStageBoss ? "+Bonus" : ""}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[var(--cv-sage)]">
                              <Swords className="h-3.5 w-3.5" />
                              {level.bossName}
                            </span>
                          </div>

                          {isUnlocked ? (
                            <Link
                              href={`/worlds/${world.slug}/level/${level.levelNumber}`}
                              className={`inline-flex items-center gap-1.5 rounded-xs px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition-colors ${
                                isCompleted
                                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                  : isStageBoss
                                    ? "border border-amber-700 bg-amber-700 text-white hover:bg-amber-800"
                                    : "border border-[var(--cv-sage)] bg-[var(--cv-sage)] text-white hover:bg-[var(--cv-sage-hover)]"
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
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--cv-muted)]">
                              <Lock className="h-3 w-3" />
                              Clear Lvl {level.levelNumber - 1}
                            </span>
                          )}
                        </div>
                      </article>
                    ) : (
                      <article className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4 opacity-90">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]">
                            Level {lvlNum}
                          </span>
                          <span
                            className={`border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                              isStageBoss
                                ? "border-amber-200 bg-amber-50 text-amber-800"
                                : isChapterTest
                                  ? "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                                  : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)]"
                            }`}
                          >
                            {isStageBoss
                              ? `Stage Boss: ${activeStageObj?.bossName ?? "Guardian"}`
                              : isChapterTest
                                ? activeChapter.chapterTestTitle
                                : "Roadmap Planned"}
                          </span>
                        </div>
                        <h4 className="mt-2 font-serif text-base font-normal text-[var(--cv-text)]">
                          {isStageBoss
                            ? `${activeStageObj?.stage} Stage Final Boss`
                            : isChapterTest
                              ? `Chapter ${activeChapter.chapterNumber} Assessment`
                              : nodeTopic}
                        </h4>
                        <p className="mt-1 text-xs text-[var(--cv-muted)]">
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
