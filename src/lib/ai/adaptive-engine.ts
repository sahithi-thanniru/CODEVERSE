import {
  buildStudentLearningProfile,
  type ConceptIntelligence,
  type StudentLearningProfile,
} from "@/lib/ai/learning-profile";
import type {
  DifficultyStage,
  LevelDefinition,
  MissionQuestion,
  WorldDefinition,
  WorldSlug,
} from "@/types/worlds";

export type AdaptiveDifficultyTier =
  | "Foundation"
  | "Standard"
  | "Challenging"
  | "Boss Ready";

export type DifficultyAdjustmentDirection =
  | "step_up"
  | "maintain"
  | "step_down"
  | "calibrating";

export interface AdaptiveDifficultyAdjustment {
  suggestedDifficulty: AdaptiveDifficultyTier;
  recommendedStage: DifficultyStage;
  adjustmentDirection: DifficultyAdjustmentDirection;
  complexityDelta: -1 | 0 | 1;
  confidence: "insufficient_data" | "moderate" | "high";
  rationale: string;
  factorsEvaluated: {
    recentAccuracyPct: number | null;
    overallAccuracyPct: number;
    avgAttemptsPerQuestion: number;
    hintDependencyRate: number;
    weakConceptCount: number;
    consistencyScore: number;
    avgAssessmentStars: number | null;
  };
}

export interface RevisionQueueItem {
  id: string;
  worldSlug: WorldSlug;
  worldName: string;
  topic: string;
  urgency: "high" | "medium" | "low";
  urgencyScore: number;
  masteryScore: number;
  accuracyPct: number;
  targetLevelNumber: number | null;
  targetLevelTitle: string | null;
  chapterNumber: number | null;
  reasons: string[];
  prerequisiteConcept: string | null;
}

export interface PrerequisiteRecommendation {
  concept: string;
  prerequisiteTopic: string;
  reason: string;
  targetLevelNumber: number | null;
  targetLevelTitle: string | null;
}

export interface PersonalizedLearningPath {
  worldSlug: WorldSlug;
  worldName: string;
  recommendedStage: DifficultyStage;
  recommendedChapterNumber: number;
  recommendedChapterTitle: string;
  recommendedNextLevelNumber: number | null;
  recommendedNextLevelTitle: string | null;
  whyThisChapter: string;
  missingPrerequisites: PrerequisiteRecommendation[];
  milestoneTracking: {
    completedInWorld: number;
    totalPlayableInWorld: number;
    totalRoadmapLevels: number;
    nextChapterTestLevel: number | null;
    levelsUntilChapterTest: number | null;
    nextStageBossLevel: number | null;
    levelsUntilStageBoss: number | null;
  };
}

export type AdaptiveMissionScenario =
  | "consistent_success"
  | "repeated_mistakes"
  | "high_hint_dependency"
  | "improving_recovery"
  | "steady";

export interface MissionAdaptiveFeedback {
  scenario: AdaptiveMissionScenario;
  headline: string;
  message: string;
  simplerExplanation?: string;
  prerequisiteTopic?: string;
  prerequisiteLevelNumber?: number;
  suggestIndependentPractice?: boolean;
  suggestHarderChallenge?: boolean;
  challengeHref?: string;
}

/**
 * Curriculum prerequisite relationships mapped in lowercase keywords.
 * Used only to guide learners toward foundational topics without locking access.
 */
const PREREQUISITE_MAP: { match: string[]; prerequisites: string[] }[] = [
  {
    match: ["nested loop", "2d", "matrix", "pattern"],
    prerequisites: ["Loops", "Conditionals", "Variables"],
  },
  {
    match: ["loop", "iteration", "while", "for "],
    prerequisites: ["Variables", "Conditionals", "Operators"],
  },
  {
    match: ["recursion", "recursive", "backtracking", "tree", "dfs"],
    prerequisites: ["Functions", "Conditionals", "Call Stack"],
  },
  {
    match: ["pointer", "memory address", "dereferenc"],
    prerequisites: ["Variables", "Data Types", "Arrays"],
  },
  {
    match: ["linked list", "stack", "queue", "graph", "heap"],
    prerequisites: ["Arrays", "Pointers", "Functions"],
  },
  {
    match: ["array", "list", "slice", "dictionary", "map", "hash", "tuple"],
    prerequisites: ["Variables", "Data Types", "Loops"],
  },
  {
    match: ["function", "method", "lambda", "scope", "closure"],
    prerequisites: ["Variables", "Conditionals", "Loops"],
  },
  {
    match: ["class", "object", "oop", "inheritance", "polymorphism"],
    prerequisites: ["Functions", "Data Types", "Control Flow"],
  },
  {
    match: ["async", "promise", "await", "callback", "hook", "state"],
    prerequisites: ["Functions", "Arrays", "Conditionals"],
  },
  {
    match: ["join", "group by", "having", "subquery", "aggregate"],
    prerequisites: ["SELECT Basics", "WHERE Filtering", "ORDER BY"],
  },
  {
    match: ["neural", "regression", "classification", "gradient", "pandas", "numpy"],
    prerequisites: ["Variables", "Arrays", "Functions"],
  },
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function findPrerequisitesForTopic(topic: string): string[] {
  const lower = topic.toLowerCase();
  for (const rule of PREREQUISITE_MAP) {
    if (rule.match.some((kw) => lower.includes(kw))) {
      return rule.prerequisites;
    }
  }
  return [];
}

function findLevelMatchingConcept(
  world: WorldDefinition,
  conceptQuery: string
): LevelDefinition | null {
  const needle = conceptQuery.toLowerCase();
  return (
    world.levels.find((lvl) =>
      lvl.concepts.some((c) => c.toLowerCase().includes(needle))
    ) ??
    world.levels.find((lvl) => lvl.title.toLowerCase().includes(needle)) ??
    null
  );
}

/**
 * Evaluates personalized difficulty adjustments using all 7 Phase 1 signals.
 * Never shifts difficulty based on a single answer (`attempts < 3 && levels < 2` stays calibrating/maintain).
 */
export function evaluateAdaptiveDifficulty(
  profile: StudentLearningProfile,
  worldFilterSlug?: WorldSlug
): AdaptiveDifficultyAdjustment {
  const worldConcepts = worldFilterSlug
    ? profile.conceptMetrics.filter((c) => c.worldSlug === worldFilterSlug)
    : profile.conceptMetrics;
  const worldLang = worldFilterSlug
    ? profile.languagesStudied.find((l) => l.worldSlug === worldFilterSlug)
    : null;

  const worldAttempts = worldConcepts.reduce((a, c) => a + c.attempts, 0);
  const worldCorrect = worldConcepts.reduce((a, c) => a + c.correctCount, 0);
  const effectiveAttempts = worldFilterSlug
    ? worldAttempts > 0
      ? worldAttempts
      : profile.overview.totalQuestionsAttempted
    : profile.overview.totalQuestionsAttempted;
  const effectiveAccuracy =
    worldFilterSlug && worldAttempts > 0
      ? Math.round((worldCorrect / worldAttempts) * 100)
      : profile.overview.overallAccuracyPct;

  const recentAccuracy = profile.overview.recentAccuracyPct;
  const effectiveRecent = recentAccuracy ?? effectiveAccuracy;
  const effectiveWeakCount = (
    worldFilterSlug && worldConcepts.length > 0
      ? worldConcepts.filter((c) => c.classification === "weak")
      : profile.weakConcepts
  ).length;
  const avgAttempts = profile.overview.avgAttemptsPerQuestion;
  const hintRate = profile.overview.hintDependencyRate;
  const consistencyScore = profile.consistency.consistencyScore;
  const avgAssessmentStars = profile.assessments.avgAssessmentStars;
  const completedCount = worldLang
    ? worldLang.levelsCompleted
    : profile.overview.totalLevelsCompleted;

  const factorsEvaluated = {
    recentAccuracyPct: recentAccuracy,
    overallAccuracyPct: effectiveAccuracy,
    avgAttemptsPerQuestion: avgAttempts,
    hintDependencyRate: hintRate,
    weakConceptCount: effectiveWeakCount,
    consistencyScore,
    avgAssessmentStars,
  };

  // Safeguard: never adjust difficulty from a single submission
  if (effectiveAttempts < 3 && completedCount < 2) {
    return {
      suggestedDifficulty: "Standard",
      recommendedStage: profile.difficultyReadiness.currentRecommendedStage,
      adjustmentDirection: "calibrating",
      complexityDelta: 0,
      confidence: "insufficient_data",
      rationale:
        "Gathering baseline telemetry (requires at least 3 mission attempts or 2 completed levels before adapting difficulty).",
      factorsEvaluated,
    };
  }

  const confidence: "moderate" | "high" =
    effectiveAttempts >= 8 || completedCount >= 5 ? "high" : "moderate";

  // Check Step-Down conditions (repeated mistakes, low recent accuracy, or high hint reliance)
  const strugglingSignals =
    (effectiveRecent < 65 && effectiveAttempts >= 3) ||
    effectiveWeakCount >= 2 ||
    (hintRate >= 1.4 && effectiveAccuracy < 75) ||
    profile.overview.accuracyTrend === "declining";

  if (strugglingSignals) {
    const reasons: string[] = [];
    if (effectiveWeakCount >= 1) {
      reasons.push(`${effectiveWeakCount} weak concept(s) need reinforcement`);
    }
    if (effectiveRecent < 65) {
      reasons.push(`recent accuracy is ${effectiveRecent}%`);
    }
    if (hintRate >= 1.4) {
      reasons.push(`hint usage is elevated (${hintRate} hints/question)`);
    }
    if (profile.overview.accuracyTrend === "declining") {
      reasons.push("accuracy has dipped in recent sessions");
    }

    return {
      suggestedDifficulty: "Foundation",
      recommendedStage: "Beginner",
      adjustmentDirection: "step_down",
      complexityDelta: -1,
      confidence,
      rationale: `Easing pace to Foundation practice because ${reasons.join(", ")}. Prerequisite review is unlocked alongside current lessons.`,
      factorsEvaluated,
    };
  }

  // Check Step-Up conditions (consistent high mastery, low hints, strong assessments/consistency)
  const strongMomentum =
    effectiveRecent >= 85 &&
    effectiveAccuracy >= 82 &&
    effectiveWeakCount === 0 &&
    hintRate <= 0.6 &&
    avgAttempts <= 1.35 &&
    (avgAssessmentStars === null || avgAssessmentStars >= 2.5);

  if (strongMomentum && (completedCount >= 8 || effectiveAttempts >= 8)) {
    const targetStage: DifficultyStage =
      profile.difficultyReadiness.currentRecommendedStage === "Beginner" &&
      completedCount >= 10
        ? "Intermediate"
        : profile.difficultyReadiness.currentRecommendedStage;

    const tier: AdaptiveDifficultyTier =
      completedCount >= 15 && consistencyScore >= 40
        ? "Boss Ready"
        : "Challenging";

    return {
      suggestedDifficulty: tier,
      recommendedStage: targetStage,
      adjustmentDirection: "step_up",
      complexityDelta: 1,
      confidence,
      rationale: `Consistent ${effectiveAccuracy}% accuracy with low hint reliance (${hintRate}/q) supports gradually increasing complexity toward ${targetStage} challenges.`,
      factorsEvaluated,
    };
  }

  return {
    suggestedDifficulty: "Standard",
    recommendedStage: profile.difficultyReadiness.currentRecommendedStage,
    adjustmentDirection: "maintain",
    complexityDelta: 0,
    confidence,
    rationale: `Balanced performance (${effectiveAccuracy}% accuracy across ${effectiveAttempts} attempt(s)) — maintaining steady progression through the active chapter.`,
    factorsEvaluated,
  };
}

/**
 * Builds prioritized Adaptive Revision Queue considering repeated misses,
 * weak concept scores, staleness, declining recent accuracy, and fading mastery.
 */
export function buildAdaptiveRevisionQueue(
  profile: StudentLearningProfile,
  worldLookup: (slug: WorldSlug) => WorldDefinition | null | undefined,
  nowMs?: number
): RevisionQueueItem[] {
  const refMs = nowMs ?? Date.parse(profile.generatedAt);
  const queue: RevisionQueueItem[] = [];

  for (const concept of profile.conceptMetrics) {
    // Never enqueue from a single isolated slip
    const hasMultiAttemptEvidence =
      concept.attempts >= 2 ||
      concept.repeatedMistakeFlag ||
      concept.needsRevisionFlag;
    if (!hasMultiAttemptEvidence) continue;

    const daysStale =
      concept.lastPracticedAt && Number.isFinite(refMs)
        ? Math.floor((refMs - Date.parse(concept.lastPracticedAt)) / MS_PER_DAY)
        : 0;

    // Detect previously solid concept slipping recently
    const slippingMastery =
      concept.attempts >= 4 &&
      concept.accuracyPct >= 70 &&
      concept.recentAccuracyPct !== null &&
      concept.recentAccuracyPct < 70;

    if (
      concept.classification !== "weak" &&
      concept.classification !== "needs_revision" &&
      !slippingMastery
    ) {
      continue;
    }

    let urgencyScore = 0;
    if (concept.repeatedMistakeFlag) urgencyScore += 40;
    if (concept.accuracyPct < 60) urgencyScore += 30;
    else if (concept.accuracyPct < 75) urgencyScore += 18;
    if (daysStale > 7) urgencyScore += Math.min(20, daysStale);
    if (slippingMastery) urgencyScore += 22;

    const urgency: RevisionQueueItem["urgency"] =
      urgencyScore >= 55 ? "high" : urgencyScore >= 30 ? "medium" : "low";

    const world = worldLookup(concept.worldSlug);
    const matchingLevel = world
      ? findLevelMatchingConcept(world, concept.topic)
      : null;

    const reasons = [...concept.revisionReasons];
    if (slippingMastery && reasons.length === 0) {
      reasons.push(
        `Previously steady concept dipped to ${concept.recentAccuracyPct}% recently`
      );
    }

    const prereqs = findPrerequisitesForTopic(concept.topic);

    queue.push({
      id: `revq-${concept.key}`,
      worldSlug: concept.worldSlug,
      worldName: concept.worldName,
      topic: concept.topic,
      urgency,
      urgencyScore,
      masteryScore: concept.masteryScore,
      accuracyPct: concept.accuracyPct,
      targetLevelNumber: matchingLevel?.levelNumber ?? null,
      targetLevelTitle: matchingLevel?.title ?? null,
      chapterNumber:
        matchingLevel?.chapterNumber ??
        (matchingLevel
          ? Math.ceil(matchingLevel.levelNumber / 10)
          : null),
      reasons,
      prerequisiteConcept: prereqs[0] ?? null,
    });
  }

  return queue.sort((a, b) => b.urgencyScore - a.urgencyScore);
}

/**
 * Generates an adaptive learning path over an existing Coding World roadmap
 * without ever locking out or duplicating levels/chapters.
 */
export function buildPersonalizedWorldPath(params: {
  profile: StudentLearningProfile;
  world: WorldDefinition;
  completedLevels: Set<number>;
  unlockedUpToLevel: number;
  revisionQueue: RevisionQueueItem[];
  difficulty: AdaptiveDifficultyAdjustment;
}): PersonalizedLearningPath {
  const { profile, world, completedLevels, revisionQueue, difficulty } = params;

  const worldRevisions = revisionQueue.filter(
    (r) => r.worldSlug === world.slug
  );

  // Locate next uncompleted authored level in progression
  const nextPlayableLevel =
    world.levels.find((lvl) => !completedLevels.has(lvl.levelNumber)) ??
    world.levels[world.levels.length - 1] ??
    null;

  const nextLevelNumber = nextPlayableLevel?.levelNumber ?? null;
  const fallbackChapterNumber = nextLevelNumber
    ? Math.ceil(nextLevelNumber / 10)
    : 1;

  // Locate active stage & chapter in roadmap
  const targetStage =
    world.stages.find((s) => s.stage === difficulty.recommendedStage) ??
    world.stages[0];

  const allChapters = world.stages.flatMap((s) => s.chapters);
  const nextChapterObj =
    allChapters.find((ch) => ch.chapterNumber === fallbackChapterNumber) ??
    targetStage?.chapters[0] ??
    allChapters[0];

  // Identify missing prerequisites from weak topics or upcoming chapter topics
  const missingPrerequisites: PrerequisiteRecommendation[] = [];
  const seenPrereqs = new Set<string>();
  const weakForWorld = profile.weakConcepts.filter(
    (c) => c.worldSlug === world.slug
  );

  for (const weak of weakForWorld) {
    const candidates = findPrerequisitesForTopic(weak.topic);
    for (const prereq of candidates) {
      if (seenPrereqs.has(prereq.toLowerCase())) continue;
      seenPrereqs.add(prereq.toLowerCase());
      const lvl = findLevelMatchingConcept(world, prereq);
      missingPrerequisites.push({
        concept: weak.topic,
        prerequisiteTopic: prereq,
        reason: `Strengthening ${prereq} makes ${weak.topic} easier to master.`,
        targetLevelNumber: lvl?.levelNumber ?? null,
        targetLevelTitle: lvl?.title ?? null,
      });
    }
  }

  let whyThisChapter = `Next open chapter aligned with your ${difficulty.recommendedStage} readiness.`;
  if (worldRevisions.length > 0 && worldRevisions[0].chapterNumber) {
    whyThisChapter = `Focus on ${worldRevisions[0].topic} (${worldRevisions[0].reasons[0] ?? "needs revision"}) before tackling harder assessments — all unlocked chapters remain open.`;
  } else if (nextPlayableLevel?.assessmentType === "chapter_test") {
    whyThisChapter = `Level ${nextPlayableLevel.levelNumber} is the Chapter ${fallbackChapterNumber} checkpoint consolidating your completed topics.`;
  } else if (difficulty.adjustmentDirection === "step_up") {
    whyThisChapter = `Strong mastery in ${world.name} supports moving cleanly into ${nextChapterObj?.title ?? "the next chapter"}.`;
  }

  // Milestone distances
  const highestCompleted =
    completedLevels.size > 0 ? Math.max(...Array.from(completedLevels)) : 0;
  const nextChapterTestLevel = Math.min(
    world.totalLevels,
    (Math.floor(highestCompleted / 10) + 1) * 10
  );
  const nextStageBossLevel =
    highestCompleted < 50 ? 50 : highestCompleted < 100 ? 100 : 150;

  return {
    worldSlug: world.slug,
    worldName: world.name,
    recommendedStage: difficulty.recommendedStage,
    recommendedChapterNumber: nextChapterObj?.chapterNumber ?? 1,
    recommendedChapterTitle: nextChapterObj?.title ?? "Foundations",
    recommendedNextLevelNumber: nextLevelNumber,
    recommendedNextLevelTitle: nextPlayableLevel?.title ?? null,
    whyThisChapter,
    missingPrerequisites: missingPrerequisites.slice(0, 3),
    milestoneTracking: {
      completedInWorld: completedLevels.size,
      totalPlayableInWorld: world.levels.length,
      totalRoadmapLevels: world.totalLevels,
      nextChapterTestLevel:
        completedLevels.size >= world.totalLevels ? null : nextChapterTestLevel,
      levelsUntilChapterTest:
        completedLevels.size >= world.totalLevels
          ? null
          : Math.max(0, nextChapterTestLevel - highestCompleted),
      nextStageBossLevel:
        completedLevels.size >= world.totalLevels ? null : nextStageBossLevel,
      levelsUntilStageBoss:
        completedLevels.size >= world.totalLevels
          ? null
          : Math.max(0, nextStageBossLevel - highestCompleted),
    },
  };
}

/**
 * Generates contextual live adaptive feedback inside MissionRunner without
 * modifying server rewards or leaking answers.
 */
export function evaluateMissionAdaptiveFeedback(params: {
  worldSlug: WorldSlug;
  level: LevelDefinition;
  mission: MissionQuestion;
  consecutiveCleanCorrect: number;
  consecutiveMissesInSession: number;
  hintsRevealedOnMission: number;
  learningProfile?: StudentLearningProfile | null;
  nextPlayableLevelNumber?: number | null;
}): MissionAdaptiveFeedback {
  const {
    worldSlug,
    level,
    mission,
    consecutiveCleanCorrect,
    consecutiveMissesInSession,
    hintsRevealedOnMission,
    learningProfile,
    nextPlayableLevelNumber,
  } = params;

  const topic = mission.topicTag ?? level.concepts[0] ?? level.title;
  const conceptIntel: ConceptIntelligence | undefined =
    learningProfile?.conceptMetrics.find(
      (c) =>
        c.worldSlug === worldSlug &&
        c.topic.toLowerCase() === topic.toLowerCase()
    );
  const prereqs = findPrerequisitesForTopic(topic);
  const simplerTip =
    mission.richExplanation?.conceptToRemember ??
    level.lesson?.keyPoints[0] ??
    level.lesson?.summary;

  // Scenario B: Repeated mistakes (either 2+ misses in session or historical mistake streak on this topic)
  if (
    consecutiveMissesInSession >= 2 ||
    (conceptIntel?.repeatedMistakeFlag && consecutiveMissesInSession >= 1)
  ) {
    return {
      scenario: "repeated_mistakes",
      headline: `Let's reinforce ${topic} before rushing ahead`,
      message:
        conceptIntel && conceptIntel.accuracyPct < 70
          ? `Repeated misses detected on ${topic} (${conceptIntel.accuracyPct}% accuracy so far). Take a slow pass through the core idea below and try another attempt.`
          : `This step in ${topic} took a couple of tries — break the logic down line by line using the core rule below.`,
      simplerExplanation: simplerTip,
      prerequisiteTopic: prereqs[0],
    };
  }

  // Scenario C: High hint usage (>= 2 hints on this question or elevated historical hint dependency)
  if (
    hintsRevealedOnMission >= 2 ||
    ((learningProfile?.overview.hintDependencyRate ?? 0) >= 1.3 &&
      (learningProfile?.overview.totalQuestionsAttempted ?? 0) >= 4 &&
      consecutiveMissesInSession === 0 &&
      consecutiveCleanCorrect === 0)
  ) {
    return {
      scenario: "high_hint_dependency",
      headline: "Build Independent Recall on This Concept",
      message:
        hintsRevealedOnMission >= 2
          ? `You've used ${hintsRevealedOnMission} hints on this step. Try predicting the outcome on your own before checking the next clue.`
          : `You've leaned on hints across recent topics—try solving this question independently using the concept rule below.`,
      simplerExplanation: simplerTip,
      suggestIndependentPractice: true,
    };
  }

  // Scenario A: Consistent success (>= 2 consecutive clean solves in level or strong accelerating profile)
  if (
    consecutiveCleanCorrect >= 2 ||
    (learningProfile?.overview.accuracyTrend === "improving" &&
      consecutiveCleanCorrect >= 1)
  ) {
    return {
      scenario: "consistent_success",
      headline:
        learningProfile?.overview.accuracyTrend === "improving"
          ? `You're improving in ${topic}!`
          : `Strong streak on ${topic}!`,
      message:
        consecutiveCleanCorrect >= 2
          ? `${consecutiveCleanCorrect} clean solves in a row without heavy hints. Complexity ramps smoothly in upcoming missions.`
          : `Your recent accuracy is trending upward (${learningProfile?.overview.recentAccuracyPct ?? learningProfile?.overview.overallAccuracyPct}%). Keep the momentum going!`,
      suggestHarderChallenge: true,
      challengeHref: nextPlayableLevelNumber
        ? `/worlds/${worldSlug}/level/${nextPlayableLevelNumber}`
        : `/worlds/${worldSlug}/placement`,
    };
  }

  // Improving after revision indicator when topic recovered recently
  if (
    conceptIntel &&
    conceptIntel.recentAccuracyPct !== null &&
    conceptIntel.recentAccuracyPct > conceptIntel.accuracyPct + 10
  ) {
    return {
      scenario: "improving_recovery",
      headline: `Recovery detected in ${topic}`,
      message: `Recent accuracy in ${topic} climbed to ${conceptIntel.recentAccuracyPct}% (up from ${conceptIntel.accuracyPct}% lifetime).`,
    };
  }

  return {
    scenario: "steady",
    headline: `Steady Progress • ${topic}`,
    message:
      level.learningObjectives?.[0] ??
      `Applying ${topic} step by step builds lasting fluency.`,
  };
}

/**
 * Convenience helper to run Phase 1 + Phase 2 in pure unit tests without DB IO.
 */
export function buildEmptyStudentProfileFallback(
  userId: string
): StudentLearningProfile {
  return buildStudentLearningProfile({
    userId,
    experienceLevel: "Beginner",
    preferredLanguages: [],
    totalXp: 0,
    totalStars: 0,
    telemetryRows: [],
    attemptEvents: [],
    progressRows: [],
    worldStates: [],
  });
}
