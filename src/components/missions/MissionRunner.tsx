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
    <pre className="overflow-x-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#040714] p-4 font-mono text-xs sm:text-sm leading-8 text-slate-100">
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
            className="mx-1 inline-block w-28 sm:w-36 rounded-lg border border-cyan-400/50 bg-[#0b1330] px-2.5 py-0.5 text-center font-mono text-xs sm:text-sm font-semibold text-cyan-200 placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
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
  const questionStartMsRef = useRef<number>(0);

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
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="card-surface relative w-full overflow-hidden rounded-3xl border border-cyan-400/40 p-7 text-center shadow-[0_32px_90px_-24px_rgba(34,211,238,0.45)] sm:p-10"
          >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(34,211,238,0.22),transparent_55%),radial-gradient(circle_at_50%_85%,rgba(168,85,247,0.2),transparent_55%)]"
          />

          <div className="relative z-10">
            <motion.div
              initial={{ rotate: -12, scale: 0.7 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 14 }}
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-300/45 bg-gradient-to-br from-purple-500/30 to-cyan-400/25 shadow-[0_0_40px_-6px_rgba(34,211,238,0.75)]"
            >
              <Trophy className="h-10 w-10 text-cyan-300" />
            </motion.div>

            <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-emerald-200">
              <Swords className="h-3.5 w-3.5" />
              Boss Defeated: {level.bossName}
            </span>

            <h1 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white sm:text-4xl">
              Level {level.levelNumber} Cleared!
            </h1>
            <p className="mt-2 text-sm text-slate-300">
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
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="rounded-2xl border border-purple-400/40 bg-[#070c22]/90 p-4 shadow-[0_0_24px_-10px_rgba(168,85,247,0.45)]"
              >
                <Sparkles className="mx-auto h-5 w-5 text-purple-300" />
                <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-purple-200">
                  +{claimResult.xpAwarded}
                </p>
                <p className="font-mono text-[11px] uppercase text-slate-400">
                  {claimResult.alreadyCompleted ? "XP (Replayed)" : "XP Earned"}
                </p>
                {typeof claimResult.newTotalXp === "number" && (
                  <p className="mt-1 font-mono text-[10px] text-purple-300/85">
                    Total: {claimResult.newTotalXp} XP
                  </p>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="rounded-2xl border border-amber-400/40 bg-[#070c22]/90 p-4 shadow-[0_0_24px_-10px_rgba(251,191,36,0.45)]"
              >
                <Coins className="mx-auto h-5 w-5 text-amber-300" />
                <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-amber-200">
                  +{totalCoinsEarned}
                </p>
                <p className="font-mono text-[11px] uppercase text-slate-400">
                  {claimResult.alreadyCompleted
                    ? "Coins (Replayed)"
                    : claimResult.bonusCoins
                      ? `Coins (+${claimResult.bonusCoins} Bonus)`
                      : "Coins"}
                </p>
                {typeof claimResult.newTotalCoins === "number" && (
                  <p className="mt-1 font-mono text-[10px] text-amber-200/85">
                    Wallet: {claimResult.newTotalCoins}
                  </p>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="rounded-2xl border border-amber-400/35 bg-[#070c22]/90 p-4"
              >
                <Star className="mx-auto h-5 w-5 fill-amber-300 text-amber-300" />
                <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-amber-200">
                  {claimResult.starsAwarded}/3
                </p>
                <p className="font-mono text-[11px] uppercase text-slate-400">
                  Stars
                </p>
              </motion.div>
            </div>

            {(claimResult.milestoneBadge ||
              claimResult.stageUnlocked ||
              claimResult.evolutionUnlocked) && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {claimResult.evolutionUnlocked && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/50 bg-purple-500/20 px-3.5 py-1.5 font-mono text-xs font-semibold text-purple-200 shadow-[0_0_20px_-6px_rgba(168,85,247,0.65)]">
                    <Crown className="h-4 w-4 text-amber-300" />
                    Hero Evolved:{" "}
                    {
                      getEvolutionStageById(
                        claimResult.evolutionUnlocked.newStageId
                      ).title
                    }
                  </span>
                )}
                {claimResult.milestoneBadge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-amber-500/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-amber-200">
                    <Award className="h-4 w-4 text-amber-300" />
                    Badge Unlocked: {claimResult.milestoneBadge}
                  </span>
                )}
                {claimResult.stageUnlocked && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-200">
                    <Unlock className="h-4 w-4 text-emerald-300" />
                    Stage Unlocked: {claimResult.stageUnlocked}
                  </span>
                )}
              </div>
            )}

            {claimResult.guestMode && (
              <p className="mt-5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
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
              <p className="mt-5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                Run{" "}
                <code>supabase/migrations/004_leaderboard_and_curriculum_upgrade.sql</code>{" "}
                in Supabase SQL Editor to persist progress and stage bonuses.
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {nextLevelNumber && (
                <Link
                  href={`/worlds/${world.slug}/level/${nextLevelNumber}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.6)] transition-all hover:brightness-110"
                >
                  <span>Next: Level {nextLevelNumber}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <Link
                href={`/worlds/${world.slug}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0a1026] px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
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
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#0b1128]/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {world.name} • Level {level.levelNumber}
        </Link>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-300">
          {level.assessmentType === "stage_boss" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
              <Crown className="h-3.5 w-3.5" />
              Stage Boss
            </span>
          )}
          {level.assessmentType === "chapter_test" && (
            <span className="rounded-full border border-purple-400/40 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-bold text-purple-200">
              Chapter Test
            </span>
          )}
          {level.lesson && (
            <button
              type="button"
              onClick={() => setShowLesson((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/12 px-3 py-1 text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 cursor-pointer"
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
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] text-emerald-200">
              Completed
            </span>
          )}
          <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-purple-200">
            Question {missionIndex + 1} of {totalMissions}
          </span>
        </div>
      </div>

      {/* Collapsible Interactive Lesson & Learning Objectives */}
      {level.lesson && showLesson && (
        <motion.section
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl border border-cyan-400/30 bg-[#081028]/95 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                Interactive Lesson • {level.stage ?? "Beginner"} Stage
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                {level.title}
              </h2>
            </div>
            {level.completionCriteria && (
              <span className="rounded-lg border border-white/10 bg-black/25 px-3 py-1 font-mono text-[11px] text-slate-300">
                {level.completionCriteria}
              </span>
            )}
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
            {level.lesson.summary}
          </p>

          {level.learningObjectives && level.learningObjectives.length > 0 && (
            <div className="mt-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-purple-300">
                Learning Objectives
              </p>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {level.learningObjectives.map((obj) => (
                  <li
                    key={obj}
                    className="flex items-start gap-2 text-xs text-slate-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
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
                  className="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-xs text-cyan-100"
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
                  className="rounded-xl border border-white/10 bg-[#040714] p-3.5"
                >
                  <p className="font-mono text-xs font-semibold text-purple-200">
                    {ex.title}
                  </p>
                  <pre className="mt-2 overflow-x-auto font-mono text-xs text-cyan-200">
                    <code>{ex.code}</code>
                  </pre>
                  <p className="mt-2 text-xs text-slate-400">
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
              className="space-y-1.5 text-left cursor-pointer"
            >
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  done
                    ? "bg-emerald-400"
                    : active
                      ? m.isBoss
                        ? "bg-gradient-to-r from-amber-400 to-purple-500"
                        : "bg-gradient-to-r from-purple-500 to-cyan-400"
                      : "bg-white/10"
                }`}
              />
              <p
                className={`hidden text-center font-mono text-[10px] uppercase tracking-wider sm:block ${
                  active ? "text-cyan-200 font-bold" : "text-slate-400"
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
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl border border-amber-400/40 bg-gradient-to-r from-[#1d1136]/95 via-[#171234]/95 to-[#0b1835]/95 p-4 sm:p-5 shadow-[0_0_36px_-12px_rgba(251,191,36,0.4)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
                <Swords className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  Level {level.levelNumber} Boss Encounter
                </p>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                  {currentMission.bossName ?? level.bossName} —{" "}
                  <span className="text-sm font-medium text-purple-200">
                    {currentMission.bossTitle ?? level.bossTitle}
                  </span>
                </h2>
              </div>
            </div>

            <span className="font-mono text-xs font-bold text-amber-200">
              BOSS HP: {bossHpPercent}%
            </span>
          </div>

          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-black/40">
            <motion.div
              animate={{ width: `${bossHpPercent}%` }}
              transition={{ duration: 0.5 }}
              className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-purple-500"
            />
          </div>
        </motion.div>
      )}

      {/* Main Question Card keyed cleanly by currentMission.id */}
      <AnimatePresence mode="wait">
        <motion.section
          key={currentMission.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22 }}
          className="card-surface rounded-3xl border border-white/12 p-6 sm:p-8"
        >
          {/* Mission Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                currentMission.isBoss
                  ? "border-amber-400/35 bg-amber-500/12 text-amber-200"
                  : "border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 font-mono text-xs text-amber-200 transition-colors hover:bg-amber-500/20 cursor-pointer"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Hint ({currentAttempt.revealedHints.length}/3)</span>
                </button>
              )}
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-slate-300">
                {currentMission.languageLabel}
              </span>
            </div>
          </div>

          {currentAttempt.revealedHints.length > 0 && (
            <div className="mt-4 space-y-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5">
              {currentAttempt.revealedHints.map((h) => (
                <p
                  key={h.tier}
                  className="flex items-start gap-2 text-xs text-amber-100"
                >
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>
                    <strong className="font-mono text-amber-200">
                      Hint {h.tier}:
                    </strong>{" "}
                    {h.hint}
                  </span>
                </p>
              ))}
            </div>
          )}

          <h1 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
            {currentMission.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
            {currentMission.prompt}
          </p>

          {/* Question Input Area by Specific Type */}
          <div className="mt-6 space-y-4">
            {(currentMission.type === "multiple_choice" ||
              currentMission.type === "predict_output") && (
              <>
                {currentMission.codeSnippet && (
                  <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-[#040714] p-4 font-mono text-xs sm:text-sm leading-relaxed text-cyan-200">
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
                        className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                          active
                            ? "border-cyan-400 bg-cyan-400/12 shadow-[0_0_24px_-8px_rgba(34,211,238,0.5)]"
                            : "border-white/10 bg-[#070b1e]/85 hover:border-purple-400/45"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${
                            active
                              ? "border-cyan-300 bg-cyan-400 text-[#050816]"
                              : "border-white/15 bg-white/[0.04] text-slate-300"
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="font-mono text-xs sm:text-sm text-slate-100 whitespace-pre-wrap">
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
                {/* Explicit Step Completion Checklist */}
                <div className="grid gap-2 sm:grid-cols-2">
                  <div
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2 font-mono text-xs ${
                      currentAttempt.selectedLine
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                        : "border-amber-400/35 bg-amber-500/10 text-amber-200"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5" />
                      Step 1: Target Buggy Line
                    </span>
                    <span className="font-bold">
                      {currentAttempt.selectedLine
                        ? `Line ${currentAttempt.selectedLine}`
                        : "Click a line below"}
                    </span>
                  </div>

                  <div
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2 font-mono text-xs ${
                      currentAttempt.selectedFix !== undefined
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                        : "border-amber-400/35 bg-amber-500/10 text-amber-200"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Step 2: Choose Fix
                    </span>
                    <span className="font-bold">
                      {currentAttempt.selectedFix !== undefined
                        ? `Option ${String.fromCharCode(65 + currentAttempt.selectedFix)}`
                        : "Pick fix below"}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                    1. Click the buggy line in the code snippet:
                  </p>
                  <div className="overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#040714]">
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
                          className={`flex w-full items-center justify-between gap-3 border-b border-white/5 px-3.5 py-2.5 text-left font-mono text-xs sm:text-sm transition-colors last:border-b-0 cursor-pointer ${
                            picked
                              ? "bg-rose-500/20 text-rose-100 ring-1 ring-inset ring-rose-400/50"
                              : "hover:bg-white/[0.05] text-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-3 overflow-x-auto">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold ${
                                picked
                                  ? "border-rose-300 bg-rose-500 text-white"
                                  : "border-white/15 bg-white/[0.04] text-slate-400"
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
                  <p className="mb-2 font-mono text-xs uppercase tracking-wider text-purple-300">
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
                          className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left font-mono text-xs sm:text-sm transition-all cursor-pointer ${
                            picked
                              ? "border-cyan-400 bg-cyan-400/12 text-cyan-100 shadow-[0_0_20px_-8px_rgba(34,211,238,0.5)]"
                              : "border-white/10 bg-[#070b1e]/85 text-slate-200 hover:border-purple-400/45"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold ${
                              picked
                                ? "border-cyan-300 bg-cyan-400 text-[#050816]"
                                : "border-white/15 bg-white/[0.04] text-slate-400"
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
                  <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Token Bank (click to insert into next blank):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {currentMission.wordBank.map((token) => (
                      <button
                        key={token}
                        type="button"
                        onClick={() => fillNextBlankFromChip(token)}
                        className="rounded-lg border border-purple-400/35 bg-purple-500/12 px-3 py-1.5 font-mono text-xs font-semibold text-purple-200 transition-colors hover:border-cyan-400/60 hover:bg-cyan-400/15 hover:text-cyan-200 cursor-pointer"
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

                <div className="rounded-2xl border border-white/10 bg-[#060a1b]/90 p-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                    Safe Verification Test Cases
                  </p>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {(evaluation?.testResults ?? currentMission.testCases).map(
                      (tc) => {
                        const hasResult = "passed" in tc;
                        return (
                          <div
                            key={tc.label}
                            className={`rounded-xl border px-3 py-2 font-mono text-xs ${
                              hasResult
                                ? tc.passed
                                  ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                                  : "border-rose-400/35 bg-rose-500/10 text-rose-200"
                                : "border-white/10 bg-white/[0.02] text-slate-300"
                            }`}
                          >
                            <div className="flex items-center justify-between font-semibold">
                              <span>{tc.label}</span>
                              {hasResult && (
                                <span>{tc.passed ? "PASS" : "FAIL"}</span>
                              )}
                            </div>
                            <div className="mt-1 text-[11px] text-slate-400">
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className={`mt-6 rounded-2xl border p-4 sm:p-5 ${
                evaluation.isCorrect
                  ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                  : evaluation.missingRequirement
                    ? "border-amber-400/40 bg-amber-500/10 text-amber-100"
                    : "border-rose-400/40 bg-rose-500/10 text-rose-100"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {evaluation.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  ) : (
                    <XCircle
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        evaluation.missingRequirement
                          ? "text-amber-300"
                          : "text-rose-300"
                      }`}
                    />
                  )}
                  <div>
                    <p className="font-[family-name:var(--font-space-grotesk)] text-base font-bold">
                      {evaluation.headline}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm opacity-95">
                      {evaluation.feedback}
                    </p>
                  </div>
                </div>

                {!evaluation.isCorrect && (
                  <button
                    type="button"
                    onClick={handleTryAgain}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Try Again
                  </button>
                )}
              </div>

              {/* Full 7-Part Animated Visual Explanation once solved */}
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
                    <p className="text-xs text-slate-300">
                      <strong className="font-mono text-amber-200">
                        Remember:{" "}
                      </strong>
                      {richExplanation.conceptToRemember}
                    </p>
                  </div>
                )
              )}
            </motion.div>
          )}

          {/* Phase 2 Live Adaptive Coach Guidance (never leaks answers) */}
          {adaptiveFeedback.scenario !== "steady" && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.25 }}
              className={`mt-5 rounded-2xl border p-4 ${
                adaptiveFeedback.scenario === "repeated_mistakes"
                  ? "border-amber-400/35 bg-amber-500/10 text-amber-100"
                  : adaptiveFeedback.scenario === "high_hint_dependency"
                    ? "border-purple-400/35 bg-purple-500/10 text-purple-100"
                    : "border-cyan-400/35 bg-cyan-500/10 text-cyan-100"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Brain className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider">
                      Adaptive Tutor • {adaptiveFeedback.headline}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed opacity-90">
                      {adaptiveFeedback.message}
                    </p>
                    {adaptiveFeedback.simplerExplanation && (
                      <p className="mt-2 rounded-lg border border-white/10 bg-[#050816]/65 px-3 py-2 text-xs text-slate-200">
                        <strong className="font-mono text-cyan-200">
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
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300/40 bg-amber-500/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-amber-100 hover:bg-amber-500/25"
                  >
                    Review {adaptiveFeedback.prerequisiteTopic} (Lvl{" "}
                    {prerequisiteLevelNumber})
                  </Link>
                )}

                {adaptiveFeedback.suggestHarderChallenge &&
                  adaptiveFeedback.challengeHref && (
                    <Link
                      href={adaptiveFeedback.challengeHref}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-cyan-300/40 bg-cyan-500/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/25"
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
              className="mt-4 flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-xs text-rose-200"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{claimError}</span>
            </div>
          )}

          {/* Action Footer with Prev Question / Submit / Try Again / Next Question */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center gap-3">
              {missionIndex > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setClaimError(null);
                    setConsecutiveMissesInSession(0);
                    setMissionIndex((idx) => Math.max(0, idx - 1));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0b1128] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-cyan-200 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous Question
                </button>
              )}

              <span className="font-mono text-xs text-slate-400">
                Reward: +{level.xpReward} XP • +{level.coinReward} Coins
                {!isAuthenticated && " (Login to persist)"}
              </span>
            </div>

            {!evaluation?.isCorrect ? (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 cursor-pointer"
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
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/45 bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-[#04101c] shadow-[0_0_26px_-6px_rgba(52,211,153,0.65)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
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
