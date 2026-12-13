import {
  getCompletedLevelsSet,
  getWorldBySlug,
  computeUnlockedUpToLevel,
} from "@/data/worlds";
import {
  buildAdaptiveRevisionQueue,
  buildPersonalizedWorldPath,
  evaluateAdaptiveDifficulty,
  type AdaptiveDifficultyAdjustment,
  type PersonalizedLearningPath,
  type RevisionQueueItem,
} from "@/lib/ai/adaptive-engine";
import type { StudentLearningProfile } from "@/lib/ai/learning-profile";
import type { UserLevelProgress, UserWorldState, WorldSlug } from "@/types/worlds";

export interface ContextualAdaptiveMessage {
  id: string;
  tone: "positive" | "focus" | "challenge" | "calibration";
  text: string;
  evidence: string;
}

export interface AdaptiveWorldGuidance {
  worldSlug: WorldSlug;
  worldName: string;
  hasSufficientWorldData: boolean;
  difficulty: AdaptiveDifficultyAdjustment;
  learningPath: PersonalizedLearningPath;
  revisionQueue: RevisionQueueItem[];
  contextualMessages: ContextualAdaptiveMessage[];
  methodologyNote: string;
}

export interface AdaptiveGlobalPlan {
  learningProfile: StudentLearningProfile;
  difficulty: AdaptiveDifficultyAdjustment;
  revisionQueue: RevisionQueueItem[];
  contextualMessages: ContextualAdaptiveMessage[];
  methodologyNote: string;
}

const METHODOLOGY_NOTE =
  "Generated from verified telemetry and level completions using transparent rule-based adaptive heuristics (no synthetic analytics or claimed ML model training).";

function buildContextualMessages(params: {
  profile: StudentLearningProfile;
  difficulty: AdaptiveDifficultyAdjustment;
  revisionQueue: RevisionQueueItem[];
  worldSlug?: WorldSlug;
  worldName?: string;
}): ContextualAdaptiveMessage[] {
  const { profile, difficulty, revisionQueue, worldSlug, worldName } = params;
  const messages: ContextualAdaptiveMessage[] = [];

  const scopedConcepts = worldSlug
    ? profile.conceptMetrics.filter((c) => c.worldSlug === worldSlug)
    : profile.conceptMetrics;
  const scopedWeak = scopedConcepts.filter((c) => c.classification === "weak");
  const scopedStrong = scopedConcepts.filter(
    (c) => c.classification === "strong"
  );
  const scopedRevisions = worldSlug
    ? revisionQueue.filter((r) => r.worldSlug === worldSlug)
    : revisionQueue;

  if (difficulty.confidence === "insufficient_data") {
    messages.push({
      id: "calibrating",
      tone: "calibration",
      text: worldName
        ? `Complete at least 3 missions in ${worldName} so CODEVERSE can calibrate your personalized difficulty and prerequisite suggestions.`
        : "Complete at least 3 missions across your chosen worlds to calibrate personalized adaptive difficulty.",
      evidence: `${difficulty.factorsEvaluated.overallAccuracyPct}% baseline accuracy recorded so far`,
    });
    return messages;
  }

  // Improving concept or positive momentum
  const recovering = scopedConcepts.find(
    (c) =>
      c.attempts >= 3 &&
      ((c.recentAccuracyPct !== null && c.recentAccuracyPct >= 80) ||
        (profile.overview.accuracyTrend === "improving" &&
          c.consecutiveMisses === 0))
  );
  if (recovering) {
    messages.push({
      id: `improving-${recovering.key}`,
      tone: "positive",
      text: `You're improving in ${recovering.worldName} ${recovering.topic}!`,
      evidence:
        profile.overview.accuracyTrend === "improving" &&
        profile.recentActivity.improvementDeltaPct !== null
          ? `+${profile.recentActivity.improvementDeltaPct}% accuracy gain across recent attempts`
          : `${recovering.recentAccuracyPct}% recent accuracy across ${recovering.attempts} attempts`,
    });
  } else if (scopedStrong.length > 0) {
    const top = scopedStrong[0];
    messages.push({
      id: `strong-${top.key}`,
      tone: "positive",
      text: `Strong command of ${top.topic} in ${top.worldName}.`,
      evidence: `${top.accuracyPct}% accuracy • ${top.masteryScore}/100 mastery`,
    });
  }

  // Weak topic reinforcement message
  if (scopedWeak.length > 0) {
    const target = scopedWeak[0];
    messages.push({
      id: `strengthen-${target.key}`,
      tone: "focus",
      text: `Let's strengthen your understanding of ${target.topic}.`,
      evidence:
        target.revisionReasons[0] ??
        `${target.accuracyPct}% accuracy across ${target.attempts} attempts`,
    });
  }

  // Stale / dipping revision alert
  const revisionHighlight = scopedRevisions.find(
    (r) => !scopedWeak.some((w) => w.topic === r.topic)
  );
  if (revisionHighlight) {
    messages.push({
      id: `revise-hint-${revisionHighlight.id}`,
      tone: "focus",
      text: `${revisionHighlight.topic} may need a quick revision.`,
      evidence:
        revisionHighlight.reasons[0] ??
        `${revisionHighlight.masteryScore}/100 retention score`,
    });
  }

  // Challenge readiness message
  if (difficulty.adjustmentDirection === "step_up") {
    messages.push({
      id: "ready-challenge",
      tone: "challenge",
      text:
        difficulty.recommendedStage !== "Beginner"
          ? `You've mastered the basics. Ready for an ${difficulty.recommendedStage} challenge?`
          : `Consistent high accuracy in ${worldName ?? "your active track"} — ready for a harder challenge?`,
      evidence: `${difficulty.factorsEvaluated.overallAccuracyPct}% accuracy • ${difficulty.factorsEvaluated.hintDependencyRate} hints/question`,
    });
  }

  if (messages.length === 0) {
    messages.push({
      id: "steady-default",
      tone: "positive",
      text: `Steady momentum in ${worldName ?? "CODEVERSE"} — continue clearing chapter missions to build mastery.`,
      evidence: `${difficulty.factorsEvaluated.overallAccuracyPct}% accuracy across recorded attempts`,
    });
  }

  return messages.slice(0, 3);
}

/**
 * Generates server-derived adaptive guidance tailored to a specific Coding World
 * while reusing Phase 1 StudentLearningProfile without recalculating duplicates.
 */
export function buildAdaptiveWorldGuidance(params: {
  profile: StudentLearningProfile;
  worldSlug: WorldSlug;
  progressRows: UserLevelProgress[];
  worldState: UserWorldState | null;
  nowMs?: number;
}): AdaptiveWorldGuidance | null {
  const { profile, worldSlug, progressRows, worldState, nowMs } = params;
  const world = getWorldBySlug(worldSlug);
  if (!world) return null;

  const completedLevels = getCompletedLevelsSet(progressRows, worldSlug);
  const unlockedUpToLevel = computeUnlockedUpToLevel(
    completedLevels,
    worldState
  );
  const difficulty = evaluateAdaptiveDifficulty(profile, worldSlug);
  const allRevisionQueue = buildAdaptiveRevisionQueue(
    profile,
    getWorldBySlug,
    nowMs
  );
  const worldRevisionQueue = allRevisionQueue
    .filter((item) => item.worldSlug === worldSlug)
    .slice(0, 4);

  const learningPath = buildPersonalizedWorldPath({
    profile,
    world,
    completedLevels,
    unlockedUpToLevel,
    revisionQueue: allRevisionQueue,
    difficulty,
  });

  const worldConcepts = profile.conceptMetrics.filter(
    (c) => c.worldSlug === worldSlug
  );
  const worldAttempts = worldConcepts.reduce((a, c) => a + c.attempts, 0);
  const hasSufficientWorldData =
    worldAttempts >= 3 || completedLevels.size >= 2;

  const contextualMessages = buildContextualMessages({
    profile,
    difficulty,
    revisionQueue: allRevisionQueue,
    worldSlug,
    worldName: world.name,
  });

  return {
    worldSlug: world.slug,
    worldName: world.name,
    hasSufficientWorldData,
    difficulty,
    learningPath,
    revisionQueue: worldRevisionQueue,
    contextualMessages,
    methodologyNote: METHODOLOGY_NOTE,
  };
}

/**
 * Generates the global cross-world Adaptive Plan from Phase 1 intelligence.
 */
export function buildAdaptiveGlobalPlan(
  profile: StudentLearningProfile,
  nowMs?: number
): AdaptiveGlobalPlan {
  const difficulty = evaluateAdaptiveDifficulty(profile);
  const revisionQueue = buildAdaptiveRevisionQueue(
    profile,
    getWorldBySlug,
    nowMs
  );
  const contextualMessages = buildContextualMessages({
    profile,
    difficulty,
    revisionQueue,
  });

  return {
    learningProfile: profile,
    difficulty,
    revisionQueue,
    contextualMessages,
    methodologyNote: METHODOLOGY_NOTE,
  };
}
