"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Crown,
  Flame,
  Lightbulb,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Star,
  Swords,
  Target,
  Terminal,
  Trophy,
  Unlock,
  XCircle,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getAdaptiveRecommendationsAction } from "@/app/actions/ai/recommendations";
import {
  completeLevelAction,
  recordMissionTelemetryAction,
  type CompleteLevelResult,
} from "@/app/actions/worlds";
import { CodeEditor } from "@/components/missions/CodeEditor";
import {
  StarRewardOverlay,
  VictoryThreeStarBanner,
} from "@/components/missions/StarRewardOverlay";
import { AnimatedExplanationCard } from "@/components/visualizers/AnimatedExplanationCard";
import { ConceptDiagram } from "@/components/visualizers/ConceptDiagram";
import { REWARD_WALLET_SYNC_EVENT } from "@/components/worlds/HeaderWalletBadge";
import { getEvolutionStageById } from "@/data/evolution";
import { getLevelFromWorld } from "@/data/worlds";

const EvolutionCelebrationOverlay = dynamic(
  () =>
    import("@/components/evolution/EvolutionCelebrationOverlay").then(
      (mod) => mod.EvolutionCelebrationOverlay
    ),
  { ssr: false }
);
import { evaluateMissionAdaptiveFeedback } from "@/lib/ai/adaptive-engine";
import { trackEvent } from "@/lib/analytics";
import {
  getDeterministicMissionHint,
  type AIHintResponse,
} from "@/lib/ai/learning-engine";
import type { StudentLearningProfile } from "@/lib/ai/learning-profile";
import { buildRichExplanation } from "@/lib/missions/explanation-builder";
import {
  evaluateMissionSubmission,
  type EvaluationResult,
  type MissionSubmissionPayload,
} from "@/lib/missions/safe-evaluator";
import type {
  CompleteCodeMission,
  LevelDefinition,
  MissionQuestion,
  WorldDefinition,
} from "@/types/worlds";

interface MissionRunnerProps {
  world: WorldDefinition;
  level: LevelDefinition;
  isAuthenticated: boolean;
  alreadyCompleted: boolean;
  playerAvatar?: string;
  initialLearningProfile?: StudentLearningProfile | null;
  nextPlayableLevelNumber?: number | null;
}

interface QuestionAttemptState {
  selectedOption?: number;
  selectedLine?: number;
  selectedFix?: number;
  blankValues: Record<string, string>;
  codeValue: string;
  evaluation: EvaluationResult | null;
  revealedHints: AIHintResponse[];
  submissionCount: number;
}

const QUESTION_TYPE_LABELS: Record<MissionQuestion["type"], string> = {
  multiple_choice: "Multiple Choice",
  predict_output: "Predict Output",
  find_error: "Find the Error",
  complete_code: "Complete Code",
  coding_challenge: "Coding Challenge",
};

function createInitialAttemptState(
  mission: MissionQuestion
): QuestionAttemptState {
  return {
    selectedOption: undefined,
    selectedLine: undefined,
    selectedFix: undefined,
    blankValues: {},
    codeValue:
      mission.type === "coding_challenge" ? mission.starterCode : "",
    evaluation: null,
    revealedHints: [],
    submissionCount: 0,
  };
}

function renderCompleteTemplate(
  mission: CompleteCodeMission,
  blankValues: Record<string, string>,
  onChangeBlank: (id: string, value: string) => void,
  disabled: boolean
): ReactNode {
  const parts = mission.codeTemplate.split(/(___\d+___)/g);
  return (
    <pre className="overflow-x-auto whitespace-pre-wrap border border-slate-800 bg-[#161B26] p-4 font-mono text-xs leading-8 text-slate-100 sm:text-sm">
      {parts.map((part, idx) => {
        const match = part.match(/^___(\d+)___$/);
        if (!match) return <span key={idx}>{part}</span>;
        const blankId = match[1];
        const blankMeta = mission.blanks.find((b) => b.id === blankId);
        return (
          <input
            key={`${blankId}-${idx}`}
            type="text"
            value={blankValues[blankId] ?? ""}
            onChange={(e) => onChangeBlank(blankId, e.target.value)}
            placeholder={blankMeta?.placeholder ?? "code"}
            disabled={disabled}
            aria-label={blankMeta?.label ?? `Blank ${blankId}`}
            className="mx-1 inline-block w-28 rounded-xs border border-[#A77B83]/60 bg-[#232939] px-2.5 py-0.5 text-center font-mono text-xs font-semibold text-white placeholder:text-slate-400 focus:border-[#78968D] focus:outline-none sm:w-36 sm:text-sm"
          />
        );
      })}
    </pre>
  );
}

export function MissionRunner({
  world,
  level,
  isAuthenticated,
  alreadyCompleted,
  playerAvatar = "neon-knight",
  initialLearningProfile = null,
  nextPlayableLevelNumber = null,
}: MissionRunnerProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();

  const [missionIndex, setMissionIndex] = useState(0);
  const currentMission = level.missions[missionIndex];
  const totalMissions = level.missions.length;

  // Strictly isolated state keyed per mission.id so switching or retrying
  // never leaks validation errors or answers across questions.
  const [attemptsById, setAttemptsById] = useState<
    Record<string, QuestionAttemptState>
  >(() => {
    const initial: Record<string, QuestionAttemptState> = {};
    for (const m of level.missions) {
      initial[m.id] = createInitialAttemptState(m);
    }
    return initial;
  });

  const currentAttempt =
    attemptsById[currentMission.id] ?? createInitialAttemptState(currentMission);

  const [verifiedSubmissions, setVerifiedSubmissions] = useState<
    Record<string, MissionSubmissionPayload>
  >({});
  const [showLesson, setShowLesson] = useState<boolean>(
    Boolean(level.lesson)
  );
  const [claiming, setClaiming] = useState(false);
  const [claimResult, setClaimResult] = useState<CompleteLevelResult | null>(
    null
  );
  const [claimError, setClaimError] = useState<string | null>(null);
  const [liveLearningProfile, setLiveLearningProfile] =
    useState<StudentLearningProfile | null>(initialLearningProfile);
  const [consecutiveCleanCorrect, setConsecutiveCleanCorrect] = useState(0);
  const [consecutiveMissesInSession, setConsecutiveMissesInSession] =
    useState(0);
  const [showStarOverlay, setShowStarOverlay] = useState(false);
  const [showEvolutionOverlay, setShowEvolutionOverlay] = useState(false);
  const triggeredRewardKeyRef = useRef<string | null>(null);
  const triggeredEvolutionKeyRef = useRef<string | null>(null);
  const startedLevelKeyRef = useRef<string | null>(null);
  const completedLevelKeyRef = useRef<string | null>(null);
  const questionStartMsRef = useRef<number>(0);

  // Track level start once per level entry (StrictMode & rerender safe)
  useEffect(() => {
    const levelKey = `${world.slug}:${level.levelNumber}`;
    if (startedLevelKeyRef.current === levelKey) return;
    startedLevelKeyRef.current = levelKey;
    trackEvent("level_started", {
      world_slug: world.slug,
      programming_language: world.name,
      difficulty: level.stage ?? world.difficulty,
      level_number: level.levelNumber,
      feature_name: level.assessmentType ?? "level",
      success: true,
    });
  }, [
    world.slug,
    world.name,
    world.difficulty,
    level.levelNumber,
    level.stage,
    level.assessmentType,
  ]);

  // Measure solve time strictly inside client lifecycle (safe for Next.js 16 prerendering)
  useEffect(() => {
    questionStartMsRef.current = Date.now();
  }, [currentMission.id]);

  const richExplanation = useMemo(
    () => buildRichExplanation(currentMission),
    [currentMission]
  );

  const adaptiveFeedback = useMemo(
    () =>
      evaluateMissionAdaptiveFeedback({
        worldSlug: world.slug,
        level,
        mission: currentMission,
        consecutiveCleanCorrect,
        consecutiveMissesInSession,
        hintsRevealedOnMission: currentAttempt.revealedHints.length,
        learningProfile: liveLearningProfile,
        nextPlayableLevelNumber,
      }),
    [
      world.slug,
      level,
      currentMission,
      consecutiveCleanCorrect,
      consecutiveMissesInSession,
      currentAttempt.revealedHints.length,
      liveLearningProfile,
      nextPlayableLevelNumber,
    ]
  );

  const prerequisiteLevelNumber = useMemo(() => {
    if (!adaptiveFeedback.prerequisiteTopic) return null;
    const needle = adaptiveFeedback.prerequisiteTopic.toLowerCase();
    const matched = world.levels.find(
      (l) =>
        l.levelNumber < level.levelNumber &&
        (l.concepts.some((c) => c.toLowerCase().includes(needle)) ||
          l.title.toLowerCase().includes(needle))
    );
    return matched?.levelNumber ?? null;
  }, [adaptiveFeedback.prerequisiteTopic, world.levels, level.levelNumber]);

  const updateCurrentAttempt = (
    updater: (prev: QuestionAttemptState) => QuestionAttemptState
  ) => {
    setAttemptsById((prev) => {
      const existing =
        prev[currentMission.id] ?? createInitialAttemptState(currentMission);
      return {
        ...prev,
        [currentMission.id]: updater(existing),
      };
    });
  };

  const handleRevealHint = () => {
    updateCurrentAttempt((prev) => {
      const nextTierNum = Math.min(3, prev.revealedHints.length + 1) as 1 | 2 | 3;
      if (prev.revealedHints.some((h) => h.tier === nextTierNum)) return prev;
      const hint = getDeterministicMissionHint(currentMission, nextTierNum);
      return {
        ...prev,
        revealedHints: [...prev.revealedHints, hint],
      };
    });
  };

  const handleSubmit = () => {
    const payload: MissionSubmissionPayload = {
      selectedOptionIndex: currentAttempt.selectedOption,
      selectedLineNumber: currentAttempt.selectedLine,
      selectedFixIndex: currentAttempt.selectedFix,
      blankValues: currentAttempt.blankValues,
      code: currentAttempt.codeValue,
    };

    const result = evaluateMissionSubmission(currentMission, payload);
    const nextAttemptNumber = result.missingRequirement
      ? currentAttempt.submissionCount
      : currentAttempt.submissionCount + 1;
    const elapsedMs =
      questionStartMsRef.current > 0
        ? Math.max(0, Date.now() - questionStartMsRef.current)
        : 0;
    if (!result.missingRequirement) {
      questionStartMsRef.current = Date.now();
    }

    updateCurrentAttempt((prev) => ({
      ...prev,
      evaluation: result,
      submissionCount: result.missingRequirement
        ? prev.submissionCount
        : prev.submissionCount + 1,
    }));

    if (!result.missingRequirement) {
      if (result.isCorrect) {
        setConsecutiveMissesInSession(0);
        if (currentAttempt.revealedHints.length <= 1) {
          setConsecutiveCleanCorrect((prev) => prev + 1);
        }
      } else {
        setConsecutiveCleanCorrect(0);
        setConsecutiveMissesInSession((prev) => prev + 1);
      }
    }

    if (isAuthenticated && !result.missingRequirement) {
      const topic =
        currentMission.topicTag ?? level.concepts[0] ?? level.title;
      void recordMissionTelemetryAction({
        worldSlug: world.slug,
        topic,
        isCorrect: result.isCorrect,
        hintsUsed: currentAttempt.revealedHints.length,
        durationMs: elapsedMs,
        levelNumber: level.levelNumber,
        missionId: currentMission.id,
        questionType: currentMission.type,
        attemptNumber: nextAttemptNumber,
      }).then((telemetryRes) => {
        if (telemetryRes.ok) {
          void getAdaptiveRecommendationsAction(world.slug).then((recRes) => {
            if (recRes.ok && recRes.globalPlan?.learningProfile) {
              setLiveLearningProfile(recRes.globalPlan.learningProfile);
            }
          });
        }
      });
    }

    if (result.isCorrect) {
      setVerifiedSubmissions((prev) => ({
        ...prev,
        [currentMission.id]: payload,
      }));
    } else {
      // Never retain verified credit if a user re-submits an invalid state
      setVerifiedSubmissions((prev) => {
        if (!(currentMission.id in prev)) return prev;
        const copy = { ...prev };
        delete copy[currentMission.id];
        return copy;
      });
    }
  };

  const handleTryAgain = () => {
    setClaimError(null);
    questionStartMsRef.current = Date.now();
    updateCurrentAttempt((prev) => {
      if (currentMission.type === "coding_challenge") {
        return { ...prev, evaluation: null };
      }
      return {
        ...createInitialAttemptState(currentMission),
        revealedHints: prev.revealedHints,
        submissionCount: prev.submissionCount,
      };
    });
  };

  const handleAdvanceOrFinish = async () => {
    if (!currentAttempt.evaluation?.isCorrect) {
      return;
    }

    if (missionIndex < totalMissions - 1) {
      setClaimError(null);
      setConsecutiveMissesInSession(0);
      setMissionIndex((idx) => idx + 1);
      return;
    }

    const allVerified = level.missions.every((m) => Boolean(verifiedSubmissions[m.id]));
    if (!allVerified) {
      setClaimError(
        "Complete and pass every mission in this level before claiming rewards."
      );
      return;
    }

    setClaiming(true);
    setClaimError(null);
    try {
      const res = await completeLevelAction({
        worldSlug: world.slug,
        levelNumber: level.levelNumber,
        submissions: verifiedSubmissions,
      });

      if (!res.ok) {
        setClaimError(res.error ?? "Could not save level completion.");
        setClaiming(false);
        return;
      }

      const levelKey = `${world.slug}:${level.levelNumber}`;
      if (
        res.ok &&
        res.persisted &&
        !res.alreadyCompleted &&
        completedLevelKeyRef.current !== levelKey
      ) {
        completedLevelKeyRef.current = levelKey;
        trackEvent("level_completed", {
          world_slug: world.slug,
          programming_language: world.name,
          difficulty: level.stage ?? world.difficulty,
          level_number: level.levelNumber,
          feature_name: res.assessmentType ?? level.assessmentType ?? "level",
          success: true,
        });

        if (
          res.assessmentType === "stage_boss" ||
          Boolean(res.stageUnlocked)
        ) {
          trackEvent("stage_completed", {
            world_slug: world.slug,
            programming_language: world.name,
            difficulty: level.stage ?? world.difficulty,
            level_number: level.levelNumber,
            feature_name: res.stageUnlocked
              ? `unlocked_${res.stageUnlocked.toLowerCase()}`
              : "stage_boss",
            success: true,
          });
        }
      }

      const earnedFreshServerStars =
        res.ok &&
        res.persisted &&
        !res.alreadyCompleted &&
        res.starsAwarded > 0 &&
        typeof res.newTotalXp === "number" &&
        typeof res.newTotalCoins === "number";
      if (earnedFreshServerStars && triggeredRewardKeyRef.current !== levelKey) {
        triggeredRewardKeyRef.current = levelKey;
        setShowStarOverlay(true);
      } else if (res.ok && res.persisted && !res.alreadyCompleted && res.evolutionUnlocked) {
        const evoKey = `${levelKey}:${res.evolutionUnlocked.newStageId}`;
        if (triggeredEvolutionKeyRef.current !== evoKey) {
          triggeredEvolutionKeyRef.current = evoKey;
          setShowEvolutionOverlay(true);
        }
      }

      if (
        res.ok &&
        res.persisted &&
        !res.alreadyCompleted &&
        typeof res.completedLevelsCount === "number" &&
        typeof window !== "undefined"
      ) {
        window.dispatchEvent(
          new CustomEvent(REWARD_WALLET_SYNC_EVENT, {
            detail: { totalCompletedLevels: res.completedLevelsCount },
          })
        );
      }

      setClaimResult(res);
      setClaiming(false);
      router.refresh();
    } catch {
      setClaimError("Network error while saving rewards. Please try again.");
      setClaiming(false);
    }
  };

  const fillNextBlankFromChip = (token: string) => {
    if (currentMission.type !== "complete_code") return;
    const emptyBlank = currentMission.blanks.find(
      (b) => !(currentAttempt.blankValues[b.id] ?? "").trim()
    );
    const targetBlank = emptyBlank ?? currentMission.blanks[0];
    if (targetBlank) {
      updateCurrentAttempt((prev) => ({
        ...prev,
        evaluation: null,
        blankValues: { ...prev.blankValues, [targetBlank.id]: token },
      }));
    }
  };

  // Level Completed Victory Screen with XP Reward Animation
  if (claimResult) {
    const nextPlayableLevel = getLevelFromWorld(
      world,
      level.levelNumber + 1
    );
    const nextLevelNumber = nextPlayableLevel
      ? nextPlayableLevel.levelNumber
      : null;
    const totalCoinsEarned =
      claimResult.coinsAwarded + (claimResult.bonusCoins ?? 0);

    return (
      <>
        <StarRewardOverlay
          visible={showStarOverlay}
          starsEarned={claimResult.starsAwarded}
          xpEarned={claimResult.xpAwarded}
          coinsEarned={totalCoinsEarned}
          newTotalXp={claimResult.newTotalXp ?? claimResult.xpAwarded}
          newTotalCoins={claimResult.newTotalCoins ?? totalCoinsEarned}
          onComplete={() => {
            setShowStarOverlay(false);
            if (claimResult.evolutionUnlocked) {
              const evoKey = `${world.slug}:${level.levelNumber}:${claimResult.evolutionUnlocked.newStageId}`;
              if (triggeredEvolutionKeyRef.current !== evoKey) {
                triggeredEvolutionKeyRef.current = evoKey;
                setShowEvolutionOverlay(true);
              }
            }
          }}
        />
        {claimResult.evolutionUnlocked && (
          <EvolutionCelebrationOverlay
            visible={showEvolutionOverlay}
            avatarId={playerAvatar}
            previousStageId={claimResult.evolutionUnlocked.previousStageId}
            newStageId={claimResult.evolutionUnlocked.newStageId}
            completedLevelsCount={
              claimResult.evolutionUnlocked.completedLevelsCount
            }
            onContinue={() => setShowEvolutionOverlay(false)}
          />
        )}
        <div className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="w-full border border-[var(--cv-border)] bg-[var(--cv-surface)] p-7 text-center sm:p-10"
          >
          <div>
            <motion.div
              initial={{ rotate: -6, scale: 0.85 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 16 }}
              className="mx-auto flex h-16 w-16 items-center justify-center border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
            >
              <Trophy className="h-8 w-8" />
            </motion.div>

            <span className="mt-5 inline-flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-emerald-800">
              <Swords className="h-3.5 w-3.5" />
              Boss Defeated: {level.bossName}
            </span>

            <h1 className="mt-4 font-serif text-3xl font-normal text-[var(--cv-text)] sm:text-4xl">
              Level {level.levelNumber} Cleared!
            </h1>
            <p className="mt-2 text-sm text-[var(--cv-muted)]">
              {level.title} • {world.name}
            </p>

            {/* Server-confirmed Three-Star Showcase */}
            <VictoryThreeStarBanner
              starsAwarded={claimResult.starsAwarded}
              alreadyCompleted={claimResult.alreadyCompleted}
              guestMode={claimResult.guestMode}
            />

            {/* Animated Rewards Row */}
            <div className="mt-7 grid grid-cols-3 gap-3">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] p-4"
              >
                <Sparkles className="mx-auto h-5 w-5 text-[var(--cv-rose)]" />
                <p className="mt-2 font-serif text-2xl font-normal text-[var(--cv-rose)]">
                  +{claimResult.xpAwarded}
                </p>
                <p className="font-mono text-[11px] uppercase text-[var(--cv-muted)]">
                  {claimResult.alreadyCompleted ? "XP (Replayed)" : "XP Earned"}
                </p>
                {typeof claimResult.newTotalXp === "number" && (
                  <p className="mt-1 font-mono text-[10px] text-[var(--cv-rose)]">
                    Total: {claimResult.newTotalXp} XP
                  </p>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 }}
                className="border border-amber-200 bg-amber-50 p-4"
              >
                <Coins className="mx-auto h-5 w-5 text-amber-700" />
                <p className="mt-2 font-serif text-2xl font-normal text-amber-800">
                  +{totalCoinsEarned}
                </p>
                <p className="font-mono text-[11px] uppercase text-amber-900/75">
                  {claimResult.alreadyCompleted
                    ? "Coins (Replayed)"
                    : claimResult.bonusCoins
                      ? `Coins (+${claimResult.bonusCoins} Bonus)`
                      : "Coins"}
                </p>
                {typeof claimResult.newTotalCoins === "number" && (
                  <p className="mt-1 font-mono text-[10px] text-amber-800">
                    Wallet: {claimResult.newTotalCoins}
                  </p>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4"
              >
                <Star className="mx-auto h-5 w-5 fill-amber-500 text-amber-600" />
                <p className="mt-2 font-serif text-2xl font-normal text-[var(--cv-text)]">
                  {claimResult.starsAwarded}/3
                </p>
                <p className="font-mono text-[11px] uppercase text-[var(--cv-muted)]">
                  Stars
                </p>
              </motion.div>
            </div>

            {(claimResult.milestoneBadge ||
              claimResult.stageUnlocked ||
              claimResult.evolutionUnlocked) && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {claimResult.evolutionUnlocked && (
                  <span className="inline-flex items-center gap-1.5 border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3.5 py-1.5 font-mono text-xs font-semibold text-[var(--cv-rose)]">
                    <Crown className="h-4 w-4 text-amber-700" />
                    Hero Evolved:{" "}
                    {
                      getEvolutionStageById(
                        claimResult.evolutionUnlocked.newStageId
                      ).title
                    }
                  </span>
                )}
                {claimResult.milestoneBadge && (
                  <span className="inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 px-3.5 py-1.5 font-mono text-xs font-semibold text-amber-800">
                    <Award className="h-4 w-4 text-amber-700" />
                    Badge Unlocked: {claimResult.milestoneBadge}
                  </span>
                )}
                {claimResult.stageUnlocked && (
                  <span className="inline-flex items-center gap-1.5 border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-800">
                    <Unlock className="h-4 w-4 text-emerald-700" />
                    Stage Unlocked: {claimResult.stageUnlocked}
                  </span>
                )}
              </div>
            )}

            {claimResult.guestMode && (
              <p className="mt-5 border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] px-4 py-2.5 text-xs text-[var(--cv-text)]">
                Guest preview completed!{" "}
                <Link href="/login" className="font-semibold underline">
                  Sign in
                </Link>{" "}
                or{" "}
                <Link href="/register" className="font-semibold underline">
                  Create an account
                </Link>{" "}
                to save XP, Coins, and level unlocks permanently.
              </p>
            )}

            {claimResult.migrationPending && (
              <p className="mt-5 border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                Run{" "}
                <code>supabase/migrations/004_leaderboard_and_curriculum_upgrade.sql</code>{" "}
                in Supabase SQL Editor to persist progress and stage bonuses.
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {nextLevelNumber && (
                <Link
                  href={`/worlds/${world.slug}/level/${nextLevelNumber}`}
                  className="inline-flex items-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
                >
                  <span>Next: Level {nextLevelNumber}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <Link
                href={`/worlds/${world.slug}`}
                className="inline-flex items-center gap-2 rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
              >
                Back to {world.name} Map
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
      </>
    );
  }

  const bossPassed = Boolean(verifiedSubmissions[currentMission.id]);
  const bossHpPercent = currentMission.isBoss ? (bossPassed ? 0 : 100) : 100;
  const evaluation = currentAttempt.evaluation;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Top breadcrumb & Progress indicator */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/worlds/${world.slug}`}
          className="inline-flex items-center gap-2 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3.5 py-2 text-xs font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {world.name} • Level {level.levelNumber}
        </Link>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--cv-muted)]">
          {level.assessmentType === "stage_boss" && (
            <span className="inline-flex items-center gap-1 border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              <Crown className="h-3.5 w-3.5" />
              Stage Boss
            </span>
          )}
          {level.assessmentType === "chapter_test" && (
            <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cv-rose)]">
              Chapter Test
            </span>
          )}
          {level.lesson && (
            <button
              type="button"
              onClick={() => setShowLesson((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--cv-sage)] transition-colors hover:border-[var(--cv-rose)]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{showLesson ? "Hide Lesson" : "Lesson & Examples"}</span>
              {showLesson ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
          {alreadyCompleted && (
            <span className="border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] text-emerald-800">
              Completed
            </span>
          )}
          <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3 py-1 text-[var(--cv-rose)]">
            Question {missionIndex + 1} of {totalMissions}
          </span>
        </div>
      </div>

      {/* Collapsible Interactive Lesson & Learning Objectives */}
      {level.lesson && showLesson && (
        <motion.section
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
                Interactive Lesson • {level.stage ?? "Beginner"} Stage
              </span>
              <h2 className="mt-1 font-serif text-2xl font-normal text-[var(--cv-text)]">
                {level.title}
              </h2>
            </div>
            {level.completionCriteria && (
              <span className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3 py-1 font-mono text-[11px] text-[var(--cv-muted)]">
                {level.completionCriteria}
              </span>
            )}
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-[var(--cv-muted)]">
            {level.lesson.summary}
          </p>

          {level.learningObjectives && level.learningObjectives.length > 0 && (
            <div className="mt-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-sage)]">
                Learning Objectives
              </p>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {level.learningObjectives.map((obj) => (
                  <li
                    key={obj}
                    className="flex items-start gap-2 text-xs text-[var(--cv-text)]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cv-rose)]" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {level.lesson.keyPoints.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {level.lesson.keyPoints.map((kp) => (
                <span
                  key={kp}
                  className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-2.5 py-1 text-xs text-[var(--cv-text)]"
                >
                  {kp}
                </span>
              ))}
            </div>
          )}

          {level.lesson.examples.length > 0 && (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {level.lesson.examples.map((ex) => (
                <div
                  key={ex.title}
                  className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-3.5"
                >
                  <p className="font-mono text-xs font-semibold text-[var(--cv-text)]">
                    {ex.title}
                  </p>
                  <pre className="mt-2 overflow-x-auto border border-slate-800 bg-[#161B26] p-3 font-mono text-xs text-slate-100">
                    <code>{ex.code}</code>
                  </pre>
                  <p className="mt-2 text-xs text-[var(--cv-muted)]">
                    {ex.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </motion.section>
      )}

      {/* Interactive Mission Step Selector Pills */}
      <div
        className="mb-6 grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${totalMissions}, minmax(0, 1fr))`,
        }}
      >
        {level.missions.map((m, idx) => {
          const done = Boolean(verifiedSubmissions[m.id]);
          const active = idx === missionIndex;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setClaimError(null);
                setConsecutiveMissesInSession(0);
                setMissionIndex(idx);
              }}
              className="cursor-pointer space-y-1.5 text-left"
            >
              <div
                className={`h-1.5 transition-all duration-300 ${
                  done
                    ? "bg-emerald-600"
                    : active
                      ? m.isBoss
                        ? "bg-amber-600"
                        : "bg-[var(--cv-rose)]"
                      : "bg-[var(--cv-border)]"
                }`}
              />
              <p
                className={`hidden text-center font-mono text-[10px] uppercase tracking-wider sm:block ${
                  active ? "font-bold text-[var(--cv-rose)]" : "text-[var(--cv-muted)]"
                }`}
              >
                {m.isBoss ? "Boss Battle" : `Question 0${idx + 1}`}
              </p>
            </button>
          );
        })}
      </div>

      {/* Boss Battle Banner */}
      {currentMission.isBoss && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 border border-amber-200 bg-amber-50 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center border border-amber-300 bg-[var(--cv-surface)] text-amber-800">
                <Swords className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-800">
                  Level {level.levelNumber} Boss Encounter
                </p>
                <h2 className="font-serif text-lg font-normal text-[var(--cv-text)]">
                  {currentMission.bossName ?? level.bossName} —{" "}
                  <span className="text-sm font-normal text-[var(--cv-rose)]">
                    {currentMission.bossTitle ?? level.bossTitle}
                  </span>
                </h2>
              </div>
            </div>

            <span className="font-mono text-xs font-semibold text-amber-900">
              BOSS HP: {bossHpPercent}%
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden bg-amber-200/70">
            <motion.div
              animate={{ width: `${bossHpPercent}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-amber-700"
            />
          </div>
        </motion.div>
      )}

      {/* Main Question Card */}
      <AnimatePresence mode="wait">
        <motion.section
          key={currentMission.id}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
          className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
        >
          {/* Mission Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                currentMission.isBoss
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
              }`}
            >
              {currentMission.isBoss ? (
                <Flame className="h-3.5 w-3.5" />
              ) : (
                <Terminal className="h-3.5 w-3.5" />
              )}
              {QUESTION_TYPE_LABELS[currentMission.type]}
            </span>

            <div className="flex items-center gap-2">
              {currentAttempt.revealedHints.length < 3 && !evaluation?.isCorrect && (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Hint ({currentAttempt.revealedHints.length}/3)</span>
                </button>
              )}
              <span className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-2.5 py-1 font-mono text-xs text-[var(--cv-muted)]">
                {currentMission.languageLabel}
              </span>
            </div>
          </div>

          {currentAttempt.revealedHints.length > 0 && (
            <div className="mt-4 space-y-2 border border-amber-200 bg-amber-50 p-3.5">
              {currentAttempt.revealedHints.map((h) => (
                <p
                  key={h.tier}
                  className="flex items-start gap-2 text-xs text-amber-950"
                >
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>
                    <strong className="font-mono text-amber-900">
                      Hint {h.tier}:
                    </strong>{" "}
                    {h.hint}
                  </span>
                </p>
              ))}
            </div>
          )}

          <h1 className="mt-4 font-serif text-2xl font-normal text-[var(--cv-text)]">
            {currentMission.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--cv-muted)] sm:text-base">
            {currentMission.prompt}
          </p>

          {/* Question Input Area by Specific Type */}
          <div className="mt-6 space-y-4">
            {(currentMission.type === "multiple_choice" ||
              currentMission.type === "predict_output") && (
              <>
                {currentMission.codeSnippet && (
                  <pre className="overflow-x-auto border border-slate-800 bg-[#161B26] p-4 font-mono text-xs leading-relaxed text-slate-100 sm:text-sm">
                    <code>{currentMission.codeSnippet}</code>
                  </pre>
                )}

                <div className="grid gap-3">
                  {currentMission.options.map((opt, idx) => {
                    const active = currentAttempt.selectedOption === idx;
                    const letter = String.fromCharCode(65 + idx);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          updateCurrentAttempt((prev) => ({
                            ...prev,
                            evaluation: null,
                            selectedOption: idx,
                          }))
                        }
                        className={`flex cursor-pointer items-center gap-3.5 border p-4 text-left transition-colors ${
                          active
                            ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)]"
                            : "border-[var(--cv-border)] bg-[var(--cv-ivory)] hover:border-[var(--cv-rose)]"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xs border font-mono text-xs font-semibold ${
                            active
                              ? "border-[var(--cv-rose)] bg-[var(--cv-rose)] text-white"
                              : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)]"
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="whitespace-pre-wrap font-mono text-xs text-[var(--cv-text)] sm:text-sm">
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {currentMission.type === "find_error" && (
              <div className="space-y-5">
                <div className="grid gap-2 sm:grid-cols-2">
                  <div
                    className={`flex items-center justify-between border px-3.5 py-2 font-mono text-xs ${
                      currentAttempt.selectedLine
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-amber-200 bg-amber-50 text-amber-800"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5" />
                      Step 1: Target Buggy Line
                    </span>
                    <span className="font-semibold">
                      {currentAttempt.selectedLine
                        ? `Line ${currentAttempt.selectedLine}`
                        : "Click a line below"}
                    </span>
                  </div>

                  <div
                    className={`flex items-center justify-between border px-3.5 py-2 font-mono text-xs ${
                      currentAttempt.selectedFix !== undefined
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-amber-200 bg-amber-50 text-amber-800"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Step 2: Choose Fix
                    </span>
                    <span className="font-semibold">
                      {currentAttempt.selectedFix !== undefined
                        ? `Option ${String.fromCharCode(65 + currentAttempt.selectedFix)}`
                        : "Pick fix below"}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-sage)]">
                    1. Click the buggy line in the code snippet:
                  </p>
                  <div className="overflow-hidden border border-slate-800 bg-[#161B26]">
                    {currentMission.codeLines.map((line, idx) => {
                      const lineNum = idx + 1;
                      const picked = currentAttempt.selectedLine === lineNum;
                      return (
                        <button
                          key={lineNum}
                          type="button"
                          onClick={() =>
                            updateCurrentAttempt((prev) => ({
                              ...prev,
                              evaluation: null,
                              selectedLine: lineNum,
                            }))
                          }
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 border-b border-white/10 px-3.5 py-2.5 text-left font-mono text-xs transition-colors last:border-b-0 sm:text-sm ${
                            picked
                              ? "bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/50"
                              : "text-slate-100 hover:bg-white/[0.06]"
                          }`}
                        >
                          <div className="flex items-center gap-3 overflow-x-auto">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xs border text-[11px] font-semibold ${
                                picked
                                  ? "border-rose-300 bg-rose-600 text-white"
                                  : "border-white/15 bg-white/[0.06] text-slate-400"
                              }`}
                            >
                              {lineNum}
                            </span>
                            <span className="whitespace-pre">{line}</span>
                          </div>
                          <span className="shrink-0 text-[10px] uppercase tracking-wider text-slate-400">
                            {picked ? "Targeted" : "Select"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
                    2. Choose the correct fix:
                  </p>
                  <div className="grid gap-2.5">
                    {currentMission.fixOptions.map((fix, idx) => {
                      const picked = currentAttempt.selectedFix === idx;
                      const letter = String.fromCharCode(65 + idx);
                      return (
                        <button
                          key={fix}
                          type="button"
                          onClick={() =>
                            updateCurrentAttempt((prev) => ({
                              ...prev,
                              evaluation: null,
                              selectedFix: idx,
                            }))
                          }
                          className={`flex cursor-pointer items-center gap-3 border px-4 py-3 text-left font-mono text-xs transition-colors sm:text-sm ${
                            picked
                              ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)] text-[var(--cv-text)]"
                              : "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-text)] hover:border-[var(--cv-rose)]"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xs border text-[11px] font-semibold ${
                              picked
                                ? "border-[var(--cv-rose)] bg-[var(--cv-rose)] text-white"
                                : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)]"
                            }`}
                          >
                            {letter}
                          </span>
                          <span className="whitespace-pre-wrap">{fix.trim()}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {currentMission.type === "complete_code" && (
              <div className="space-y-4">
                {renderCompleteTemplate(
                  currentMission,
                  currentAttempt.blankValues,
                  (id, val) =>
                    updateCurrentAttempt((prev) => ({
                      ...prev,
                      evaluation: null,
                      blankValues: { ...prev.blankValues, [id]: val },
                    })),
                  Boolean(evaluation?.isCorrect)
                )}

                <div>
                  <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--cv-muted)]">
                    Token Bank (click to insert into next blank):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {currentMission.wordBank.map((token) => (
                      <button
                        key={token}
                        type="button"
                        onClick={() => fillNextBlankFromChip(token)}
                        className="cursor-pointer rounded-xs border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--cv-rose)] transition-colors hover:border-[var(--cv-rose)]"
                      >
                        {token}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentMission.type === "coding_challenge" && (
              <div className="space-y-4">
                <CodeEditor
                  value={currentAttempt.codeValue}
                  onChange={(val) =>
                    updateCurrentAttempt((prev) => ({
                      ...prev,
                      evaluation: null,
                      codeValue: val,
                    }))
                  }
                  starterCode={currentMission.starterCode}
                  languageLabel={currentMission.languageLabel}
                />

                <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-sage)]">
                    Safe Verification Test Cases
                  </p>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {(evaluation?.testResults ?? currentMission.testCases).map(
                      (tc) => {
                        const hasResult = "passed" in tc;
                        return (
                          <div
                            key={tc.label}
                            className={`border px-3 py-2 font-mono text-xs ${
                              hasResult
                                ? tc.passed
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                  : "border-rose-200 bg-rose-50 text-rose-900"
                                : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-text)]"
                            }`}
                          >
                            <div className="flex items-center justify-between font-semibold">
                              <span>{tc.label}</span>
                              {hasResult && (
                                <span>{tc.passed ? "PASS" : "FAIL"}</span>
                              )}
                            </div>
                            <div className="mt-1 text-[11px] text-[var(--cv-muted)]">
                              {tc.inputPreview} → {tc.expectedOutput}
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Evaluation Feedback + Interactive Visual & Animated Explanations */}
          {evaluation && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className={`mt-6 border p-4 sm:p-5 ${
                evaluation.isCorrect
                  ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : evaluation.missingRequirement
                    ? "border-amber-200 bg-amber-50 text-amber-950"
                    : "border-rose-200 bg-rose-50 text-rose-950"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {evaluation.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  ) : (
                    <XCircle
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        evaluation.missingRequirement
                          ? "text-amber-700"
                          : "text-rose-700"
                      }`}
                    />
                  )}
                  <div>
                    <p className="font-serif text-lg font-normal">
                      {evaluation.headline}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm">
                      {evaluation.feedback}
                    </p>
                  </div>
                </div>

                {!evaluation.isCorrect && (
                  <button
                    type="button"
                    onClick={handleTryAgain}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Try Again
                  </button>
                )}
              </div>

              {evaluation.isCorrect ? (
                <AnimatedExplanationCard
                  explanation={richExplanation}
                  languageLabel={currentMission.languageLabel}
                />
              ) : (
                !evaluation.missingRequirement &&
                richExplanation.animationSteps[0] && (
                  <div className="mt-4 space-y-2">
                    <ConceptDiagram
                      kind={richExplanation.diagramKind}
                      step={richExplanation.animationSteps[0]}
                      languageLabel={currentMission.languageLabel}
                    />
                    <p className="text-xs text-[var(--cv-text)]">
                      <strong className="font-mono text-amber-900">
                        Remember:{" "}
                      </strong>
                      {richExplanation.conceptToRemember}
                    </p>
                  </div>
                )
              )}
            </motion.div>
          )}

          {/* Phase 2 Live Adaptive Coach Guidance */}
          {adaptiveFeedback.scenario !== "steady" && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.25 }}
              className={`mt-5 border p-4 ${
                adaptiveFeedback.scenario === "repeated_mistakes"
                  ? "border-amber-200 bg-amber-50 text-amber-950"
                  : adaptiveFeedback.scenario === "high_hint_dependency"
                    ? "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-text)]"
                    : "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-text)]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Brain className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cv-rose)]" />
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                      Adaptive Tutor • {adaptiveFeedback.headline}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--cv-muted)]">
                      {adaptiveFeedback.message}
                    </p>
                    {adaptiveFeedback.simplerExplanation && (
                      <p className="mt-2 border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2 text-xs text-[var(--cv-text)]">
                        <strong className="font-mono text-[var(--cv-sage)]">
                          Core Intuition:{" "}
                        </strong>
                        {adaptiveFeedback.simplerExplanation}
                      </p>
                    )}
                  </div>
                </div>

                {prerequisiteLevelNumber && (
                  <Link
                    href={`/worlds/${world.slug}/level/${prerequisiteLevelNumber}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xs border border-amber-300 bg-[var(--cv-surface)] px-3 py-1.5 font-mono text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    Review {adaptiveFeedback.prerequisiteTopic} (Lvl{" "}
                    {prerequisiteLevelNumber})
                  </Link>
                )}

                {adaptiveFeedback.suggestHarderChallenge &&
                  adaptiveFeedback.challengeHref && (
                    <Link
                      href={adaptiveFeedback.challengeHref}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-3 py-1.5 font-mono text-[11px] font-medium text-white hover:bg-[var(--cv-sage-hover)]"
                    >
                      Challenge Ahead
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
              </div>
            </motion.div>
          )}

          {claimError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{claimError}</span>
            </div>
          )}

          {/* Action Footer */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cv-border)] pt-5">
            <div className="flex flex-wrap items-center gap-3">
              {missionIndex > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setClaimError(null);
                    setConsecutiveMissesInSession(0);
                    setMissionIndex((idx) => Math.max(0, idx - 1));
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-3.5 py-2 text-xs font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous Question
                </button>
              )}

              <span className="font-mono text-xs text-[var(--cv-muted)]">
                Reward: +{level.xpReward} XP • +{level.coinReward} Coins
                {!isAuthenticated && " (Login to persist)"}
              </span>
            </div>

            {!evaluation?.isCorrect ? (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
              >
                <span>
                  {currentMission.isBoss ? "Strike Boss" : "Submit Answer"}
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled={claiming}
                onClick={handleAdvanceOrFinish}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-emerald-700 bg-emerald-700 px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
              >
                {claiming && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {missionIndex < totalMissions - 1
                    ? "Next Question"
                    : claiming
                      ? "Claiming Rewards..."
                      : "Claim Victory Rewards"}
                </span>
                {!claiming && <ArrowRight className="h-4 w-4" />}
              </button>
            )}
          </div>
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
