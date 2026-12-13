import {
  CODING_WORLDS_LIST,
  getWorldBySlug,
} from "@/data/worlds";
import type { ExperienceLevel } from "@/types/profile";
import type { LearningDifficultyPreference } from "@/types/settings";
import type {
  DifficultyStage,
  LearningAttemptEventRow,
  QuestionType,
  TopicTelemetryRow,
  UserLevelProgress,
  UserWorldState,
  WorldSlug,
} from "@/types/worlds";

export type ConceptClassification =
  | "strong"
  | "developing"
  | "weak"
  | "needs_revision";

export type AccuracyTrend =
  | "improving"
  | "steady"
  | "declining"
  | "insufficient_data";

export type ConsistencyRating =
  | "Consistent"
  | "Building"
  | "Sporadic"
  | "New Learner";

export type MasteryBand =
  | "Foundation"
  | "Developing"
  | "Proficient"
  | "Advanced"
  | "Mastery";

export interface ConceptIntelligence {
  key: string;
  worldSlug: WorldSlug;
  worldName: string;
  topic: string;
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPct: number;
  recentAccuracyPct: number | null;
  consecutiveMisses: number;
  hintsUsed: number;
  avgHintsPerAttempt: number;
  avgSolveTimeSeconds: number | null;
  masteryScore: number;
  classification: ConceptClassification;
  repeatedMistakeFlag: boolean;
  needsRevisionFlag: boolean;
  revisionReasons: string[];
  repeatedMissionIds: string[];
  lastPracticedAt: string | null;
}

export interface LanguageProficiencySummary {
  worldSlug: WorldSlug;
  worldName: string;
  category: string;
  preferredDuringOnboarding: boolean;
  levelsCompleted: number;
  totalLevels: number;
  completionPct: number;
  placementStage: DifficultyStage | null;
  attempts: number;
  accuracyPct: number | null;
  masteryScore: number;
  readinessStage: DifficultyStage;
}

export interface QuestionTypeStat {
  questionType: QuestionType;
  attempts: number;
  correctCount: number;
  accuracyPct: number;
  avgSolveTimeSeconds: number | null;
}

export interface MultiAttemptQuestionInsight {
  worldSlug: WorldSlug;
  worldName: string;
  levelNumber: number | null;
  missionId: string;
  topic: string;
  attempts: number;
  incorrectAttempts: number;
  eventuallySolved: boolean;
  lastAttemptAt: string;
}

export type LearningSpeedRating =
  | "Fast"
  | "Steady"
  | "Thorough"
  | "Not Enough Data";

export interface StageReadinessAssessment {
  stage: DifficultyStage;
  status: "Mastered" | "Ready" | "In Progress" | "Needs Foundation";
  readinessScore: number;
  rationale: string;
}

export interface RecommendedLearningActivity {
  id: string;
  priority: "high" | "medium" | "low";
  activityType:
    | "revise_weak_concept"
    | "practice_incorrect_questions"
    | "review_stale_concept"
    | "take_chapter_assessment"
    | "continue_learning"
    | "explore_next_chapter"
    | "attempt_challenge"
    | "improve_language_performance"
    | "take_placement";
  title: string;
  worldSlug: WorldSlug;
  worldName: string;
  targetLevelNumber?: number;
  topic?: string;
  whyRecommended: string;
}

export interface LearningIntelligenceInput {
  userId: string;
  experienceLevel: ExperienceLevel;
  preferredLanguages: string[];
  totalXp: number;
  totalStars: number;
  telemetryRows: TopicTelemetryRow[];
  attemptEvents: LearningAttemptEventRow[];
  progressRows: UserLevelProgress[];
  worldStates: UserWorldState[];
  learningDifficultyPreference?: LearningDifficultyPreference;
  dailyGoalMinutes?: number;
  battleStats?: {
    battle_rating: number;
    battles_played: number;
    wins: number;
    current_win_streak: number;
  } | null;
  nowIso?: string;
}

export interface StudentLearningProfile {
  userId: string;
  generatedAt: string;
  hasSufficientData: boolean;
  methodology: {
    mode: "statistical-rule-based";
    description: string;
  };
  overview: {
    overallMasteryScore: number;
    masteryBand: MasteryBand;
    totalQuestionsAttempted: number;
    totalCorrectAnswers: number;
    totalIncorrectAnswers: number;
    overallAccuracyPct: number;
    recentAccuracyPct: number | null;
    accuracyTrend: AccuracyTrend;
    avgAttemptsPerQuestion: number;
    firstTrySuccessRatePct: number | null;
    totalHintsRequested: number;
    hintDependencyRate: number;
    avgSolveTimeSeconds: number | null;
    learningSpeed: LearningSpeedRating;
    totalStudyMinutes: number;
    totalLevelsCompleted: number;
    worldsExploredCount: number;
  };
  recentActivity: {
    levelsCompletedLast7Days: number;
    questionsAttemptedLast7Days: number;
    improvementDeltaPct: number | null;
    improvementSummary: string;
  };
  assessments: {
    chapterTestsCompleted: number;
    stageBossesCompleted: number;
    avgAssessmentStars: number | null;
    assessmentPassRatePct: number | null;
  };
  consistency: {
    currentStreakDays: number;
    longestStreakDays: number;
    activeDaysLast14: number;
    activeDaysTotal: number;
    consistencyScore: number;
    consistencyRating: ConsistencyRating;
    dailyGoalMinutes: number;
  };
  languagesStudied: LanguageProficiencySummary[];
  conceptMetrics: ConceptIntelligence[];
  strongConcepts: ConceptIntelligence[];
  weakConcepts: ConceptIntelligence[];
  revisionConcepts: ConceptIntelligence[];
  multiAttemptQuestions: MultiAttemptQuestionInsight[];
  questionTypeBreakdown: QuestionTypeStat[];
  difficultyReadiness: {
    currentRecommendedStage: DifficultyStage;
    readinessScore: number;
    declaredExperience: ExperienceLevel;
    preferredDifficultySetting: LearningDifficultyPreference;
    stages: StageReadinessAssessment[];
  };
  recommendedNextTopic: {
    worldSlug: WorldSlug;
    worldName: string;
    topic: string;
    targetLevelNumber?: number;
    difficulty: DifficultyStage;
    reason: string;
  } | null;
  recommendedActivities: RecommendedLearningActivity[];
}

const LANGUAGE_TO_WORLD_SLUGS: Record<string, WorldSlug> = {
  python: "python",
  java: "java",
  c: "c",
  "c++": "cpp",
  cpp: "cpp",
  javascript: "javascript",
  js: "javascript",
  "html/css": "html",
  html: "html",
  css: "css",
  react: "react",
  typescript: "typescript",
  sql: "sql",
  "node.js": "nodejs",
  nodejs: "nodejs",
  dsa: "dsa",
  ai: "ai",
};

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcDateKey(isoOrMs: string | number): string | null {
  const ms = typeof isoOrMs === "number" ? isoOrMs : Date.parse(isoOrMs);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toISOString().slice(0, 10);
}

function dateKeyToDayNumber(key: string): number {
  return Math.floor(Date.parse(`${key}T00:00:00.000Z`) / DAY_MS);
}

function inferReferenceMs(input: LearningIntelligenceInput): number {
  if (input.nowIso) {
    const parsed = Date.parse(input.nowIso);
    if (Number.isFinite(parsed)) return parsed;
  }

  let latest = 0;
  for (const row of input.progressRows) {
    const t = Date.parse(row.completed_at);
    if (Number.isFinite(t) && t > latest) latest = t;
  }
  for (const ev of input.attemptEvents) {
    const t = Date.parse(ev.created_at);
    if (Number.isFinite(t) && t > latest) latest = t;
  }
  for (const tel of input.telemetryRows) {
    if (tel.last_practiced_at) {
      const t = Date.parse(tel.last_practiced_at);
      if (Number.isFinite(t) && t > latest) latest = t;
    }
  }
  return latest > 0 ? latest : Date.UTC(2026, 0, 1);
}

function resolveMasteryBand(score: number): MasteryBand {
  if (score >= 88) return "Mastery";
  if (score >= 74) return "Advanced";
  if (score >= 56) return "Proficient";
  if (score >= 35) return "Developing";
  return "Foundation";
}

function computeConsistencyMetrics(
  progressRows: UserLevelProgress[],
  attemptEvents: LearningAttemptEventRow[],
  telemetryRows: TopicTelemetryRow[],
  referenceMs: number,
  dailyGoalMinutes: number
): StudentLearningProfile["consistency"] {
  const activeDaySet = new Set<string>();

  for (const row of progressRows) {
    const key = toUtcDateKey(row.completed_at);
    if (key) activeDaySet.add(key);
  }
  for (const ev of attemptEvents) {
    const key = toUtcDateKey(ev.created_at);
    if (key) activeDaySet.add(key);
  }
  for (const tel of telemetryRows) {
    if (tel.last_practiced_at) {
      const key = toUtcDateKey(tel.last_practiced_at);
      if (key) activeDaySet.add(key);
    }
  }

  const activeDaysTotal = activeDaySet.size;
  if (activeDaysTotal === 0) {
    return {
      currentStreakDays: 0,
      longestStreakDays: 0,
      activeDaysLast14: 0,
      activeDaysTotal: 0,
      consistencyScore: 0,
      consistencyRating: "New Learner",
      dailyGoalMinutes,
    };
  }

  const sortedDays = Array.from(activeDaySet)
    .map(dateKeyToDayNumber)
    .filter((d) => Number.isFinite(d))
    .sort((a, b) => a - b);

  const todayNum = Math.floor(referenceMs / DAY_MS);
  const last14Start = todayNum - 13;
  const activeDaysLast14 = sortedDays.filter(
    (d) => d >= last14Start && d <= todayNum
  ).length;

  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < sortedDays.length; i += 1) {
    if (sortedDays[i] === sortedDays[i - 1] + 1) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else if (sortedDays[i] > sortedDays[i - 1]) {
      running = 1;
    }
  }

  // Current streak stays alive if practiced today or yesterday (matching leaderboard SQL)
  const latestDay = sortedDays[sortedDays.length - 1];
  let currentStreak = 0;
  if (latestDay >= todayNum - 1) {
    currentStreak = 1;
    for (let i = sortedDays.length - 2; i >= 0; i -= 1) {
      if (sortedDays[i] === sortedDays[i + 1] - 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  // Statistical consistency score (0..100): combines 14-day density (65%) + active streak momentum (35%)
  const densityScore = Math.min(100, (activeDaysLast14 / 10) * 100);
  const streakScore = Math.min(100, (currentStreak / 7) * 100);
  const consistencyScore = Math.round(densityScore * 0.65 + streakScore * 0.35);

  let consistencyRating: ConsistencyRating = "New Learner";
  if (consistencyScore >= 70) {
    consistencyRating = "Consistent";
  } else if (consistencyScore >= 35) {
    consistencyRating = "Building";
  } else if (activeDaysTotal > 0) {
    consistencyRating = "Sporadic";
  }

  return {
    currentStreakDays: currentStreak,
    longestStreakDays: longestStreak,
    activeDaysLast14,
    activeDaysTotal,
    consistencyScore,
    consistencyRating,
    dailyGoalMinutes,
  };
}

function buildConceptMetrics(
  telemetryRows: TopicTelemetryRow[],
  attemptEvents: LearningAttemptEventRow[],
  referenceMs: number
): ConceptIntelligence[] {
  // Index attempt events by world_slug + topic for fine-grained time, mistake streaks, and recent accuracy
  const eventsByKey = new Map<string, LearningAttemptEventRow[]>();
  for (const ev of attemptEvents) {
    const key = `${ev.world_slug}::${ev.topic.toLowerCase()}`;
    const list = eventsByKey.get(key) ?? [];
    list.push(ev);
    eventsByKey.set(key, list);
  }

  const results: ConceptIntelligence[] = [];
  const handledKeys = new Set<string>();

  for (const row of telemetryRows) {
    if (row.attempts <= 0) continue;
    const normKey = `${row.world_slug}::${row.topic.toLowerCase()}`;
    handledKeys.add(normKey);

    const worldName = getWorldBySlug(row.world_slug)?.name ?? row.world_slug;
    const attempts = row.attempts;
    const correctCount = Math.min(attempts, Math.max(0, row.correct_count));
    const incorrectCount = Math.max(0, attempts - correctCount);
    const accuracyPct = Math.round((correctCount / attempts) * 100);
    const avgHintsPerAttempt = Number((row.hints_used / attempts).toFixed(2));

    const topicEvents = (eventsByKey.get(normKey) ?? []).sort(
      (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)
    );

    // Recent outcomes: prefer stored rolling recent_outcomes, fallback to attempt events slice
    const rollingOutcomes: boolean[] =
      row.recent_outcomes && row.recent_outcomes.length > 0
        ? row.recent_outcomes
        : topicEvents.slice(-10).map((e) => e.is_correct);

    const recentAccuracyPct =
      rollingOutcomes.length > 0
        ? Math.round(
            (rollingOutcomes.filter(Boolean).length / rollingOutcomes.length) *
              100
          )
        : null;

    // Consecutive trailing misses: prefer stored value or derive from events
    let consecutiveMisses = row.consecutive_misses ?? 0;
    if (row.consecutive_misses === undefined && rollingOutcomes.length > 0) {
      consecutiveMisses = 0;
      for (let i = rollingOutcomes.length - 1; i >= 0; i -= 1) {
        if (!rollingOutcomes[i]) consecutiveMisses += 1;
        else break;
      }
    }

    // Solve time: prefer telemetry.total_time_ms, fallback to topic attemptEvents sum
    const eventTimeSum = topicEvents.reduce(
      (acc, ev) => acc + Math.max(0, ev.duration_ms || 0),
      0
    );
    const totalTimeMs =
      typeof row.total_time_ms === "number" && row.total_time_ms > 0
        ? row.total_time_ms
        : eventTimeSum;
    const avgSolveTimeSeconds =
      totalTimeMs > 0 ? Math.round(totalTimeMs / attempts / 1000) : null;

    // Identify missions missed 2+ times inside this topic
    const missCountByMission = new Map<string, number>();
    for (const ev of topicEvents) {
      if (!ev.is_correct && ev.mission_id) {
        missCountByMission.set(
          ev.mission_id,
          (missCountByMission.get(ev.mission_id) ?? 0) + 1
        );
      }
    }
    const repeatedMissionIds = Array.from(missCountByMission.entries())
      .filter(([, count]) => count >= 2)
      .map(([missionId]) => missionId);

    const repeatedMistakeFlag =
      consecutiveMisses >= 2 || repeatedMissionIds.length > 0;

    // Check staleness (not practiced in > 7 days)
    const lastPracticedAt =
      row.last_practiced_at ??
      (topicEvents.length > 0
        ? topicEvents[topicEvents.length - 1].created_at
        : null);
    const daysSincePractice = lastPracticedAt
      ? Math.floor((referenceMs - Date.parse(lastPracticedAt)) / DAY_MS)
      : null;

    // Sample-size Bayesian shrinkage + hint penalty + streak penalty -> 0..100 mastery score
    // Shrinks small sample sizes gently toward prior 65 so 1/1 isn't immediately 100 mastery.
    const priorWeight = 2;
    const adjustedAccuracy =
      ((correctCount + priorWeight * 0.65) / (attempts + priorWeight)) * 100;
    const hintPenalty = Math.min(18, avgHintsPerAttempt * 8);
    const streakPenalty = Math.min(20, consecutiveMisses * 9);
    const masteryScore = Math.max(
      0,
      Math.min(
        100,
        Math.round(adjustedAccuracy - hintPenalty - streakPenalty)
      )
    );

    // Avoid judging mastery harshly from a single miss; require multi-attempt evidence for weak flags
    const hasMultiAttemptEvidence =
      attempts >= 2 || consecutiveMisses >= 2 || repeatedMissionIds.length > 0;

    const revisionReasons: string[] = [];
    if (repeatedMistakeFlag) {
      revisionReasons.push(
        consecutiveMisses >= 2
          ? `${consecutiveMisses} consecutive incorrect attempts recorded`
          : `Repeated mistakes on ${repeatedMissionIds.length} mission(s)`
      );
    }
    if (hasMultiAttemptEvidence && accuracyPct < 70) {
      revisionReasons.push(`Accuracy (${accuracyPct}%) is below 70% threshold`);
    }
    if (
      recentAccuracyPct !== null &&
      attempts >= 4 &&
      recentAccuracyPct + 15 < accuracyPct
    ) {
      revisionReasons.push(
        `Recent accuracy dropped to ${recentAccuracyPct}% vs ${accuracyPct}% overall`
      );
    }
    if (hasMultiAttemptEvidence && avgHintsPerAttempt >= 1.5 && accuracyPct < 85) {
      revisionReasons.push(
        `High hint reliance (${avgHintsPerAttempt} hints/attempt)`
      );
    }
    if (
      daysSincePractice !== null &&
      daysSincePractice > 7 &&
      masteryScore < 85
    ) {
      revisionReasons.push(
        `Not practiced in ${daysSincePractice} days (spaced revision recommended)`
      );
    }

    const needsRevisionFlag = revisionReasons.length > 0;

    let classification: ConceptClassification = "developing";
    if (
      hasMultiAttemptEvidence &&
      (accuracyPct < 70 ||
        consecutiveMisses >= 2 ||
        (avgHintsPerAttempt >= 1.5 && accuracyPct < 80))
    ) {
      classification = "weak";
    } else if (needsRevisionFlag) {
      classification = "needs_revision";
    } else if (
      attempts >= 2 &&
      accuracyPct >= 80 &&
      avgHintsPerAttempt < 1.0 &&
      consecutiveMisses === 0
    ) {
      classification = "strong";
    }

    results.push({
      key: `${row.world_slug}:${row.topic}`,
      worldSlug: row.world_slug,
      worldName,
      topic: row.topic,
      attempts,
      correctCount,
      incorrectCount,
      accuracyPct,
      recentAccuracyPct,
      consecutiveMisses,
      hintsUsed: row.hints_used,
      avgHintsPerAttempt,
      avgSolveTimeSeconds,
      masteryScore,
      classification,
      repeatedMistakeFlag,
      needsRevisionFlag,
      revisionReasons,
      repeatedMissionIds,
      lastPracticedAt,
    });
  }

  // Synthesize concepts from attemptEvents if telemetryRows hadn't aggregated yet
  for (const [normKey, events] of eventsByKey.entries()) {
    if (handledKeys.has(normKey) || events.length === 0) continue;
    const sample = events[0];
    const attempts = events.length;
    const correctCount = events.filter((e) => e.is_correct).length;
    const hintsUsed = events.reduce((a, e) => a + e.hints_used, 0);
    const totalTimeMs = events.reduce((a, e) => a + e.duration_ms, 0);
    const synthetic = buildConceptMetrics(
      [
        {
          world_slug: sample.world_slug,
          topic: sample.topic,
          attempts,
          correct_count: correctCount,
          hints_used: hintsUsed,
          total_time_ms: totalTimeMs,
          recent_outcomes: events.slice(-10).map((e) => e.is_correct),
          last_practiced_at: events[events.length - 1].created_at,
        },
      ],
      events,
      referenceMs
    );
    results.push(...synthetic);
  }

  return results.sort((a, b) => a.masteryScore - b.masteryScore);
}

/**
 * Central Phase 1 AI Learning Intelligence Engine.
 * Synthesizes telemetry aggregates, granular attempt events, level & chapter
 * assessment completions, consistency metrics, and language preferences into a
 * structured StudentLearningProfile using transparent statistical & rule-based logic.
 */
export function buildStudentLearningProfile(
  input: LearningIntelligenceInput
): StudentLearningProfile {
  const referenceMs = inferReferenceMs(input);
  const generatedAt = input.nowIso ?? new Date(referenceMs).toISOString();

  // 1. Telemetry & Attempt Overview
  const totalFromRows = input.telemetryRows.reduce(
    (acc, r) => acc + Math.max(0, r.attempts),
    0
  );
  const totalQuestionsAttempted =
    totalFromRows > 0 ? totalFromRows : input.attemptEvents.length;

  const correctFromRows = input.telemetryRows.reduce(
    (acc, r) => acc + Math.min(r.attempts, Math.max(0, r.correct_count)),
    0
  );
  const totalCorrectAnswers =
    totalFromRows > 0
      ? correctFromRows
      : input.attemptEvents.filter((e) => e.is_correct).length;
  const totalIncorrectAnswers = Math.max(
    0,
    totalQuestionsAttempted - totalCorrectAnswers
  );
  const overallAccuracyPct =
    totalQuestionsAttempted > 0
      ? Math.round((totalCorrectAnswers / totalQuestionsAttempted) * 100)
      : 0;

  const totalHintsFromRows = input.telemetryRows.reduce(
    (acc, r) => acc + Math.max(0, r.hints_used),
    0
  );
  const totalHintsRequested =
    totalHintsFromRows > 0
      ? totalHintsFromRows
      : input.attemptEvents.reduce((acc, e) => acc + e.hints_used, 0);
  const hintDependencyRate =
    totalQuestionsAttempted > 0
      ? Number((totalHintsRequested / totalQuestionsAttempted).toFixed(2))
      : 0;

  // Solve time totals
  const telemetryTimeMs = input.telemetryRows.reduce(
    (acc, r) => acc + Math.max(0, r.total_time_ms ?? 0),
    0
  );
  const eventsTimeMs = input.attemptEvents.reduce(
    (acc, e) => acc + Math.max(0, e.duration_ms ?? 0),
    0
  );
  const totalTimeMs = telemetryTimeMs > 0 ? telemetryTimeMs : eventsTimeMs;
  const avgSolveTimeSeconds =
    totalTimeMs > 0 && totalQuestionsAttempted > 0
      ? Math.round(totalTimeMs / totalQuestionsAttempted / 1000)
      : null;
  const totalStudyMinutes = Math.round(totalTimeMs / 60000);

  // Recent accuracy & trend from attemptEvents (chronological)
  const sortedEvents = [...input.attemptEvents].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)
  );
  let recentAccuracyPct: number | null = null;
  let accuracyTrend: AccuracyTrend = "insufficient_data";
  let improvementDeltaPct: number | null = null;

  if (sortedEvents.length >= 4) {
    const recentSlice = sortedEvents.slice(-10);
    recentAccuracyPct = Math.round(
      (recentSlice.filter((e) => e.is_correct).length / recentSlice.length) *
        100
    );
    if (sortedEvents.length >= 8) {
      const mid = Math.floor(sortedEvents.length / 2);
      const earlyHalf = sortedEvents.slice(0, mid);
      const lateHalf = sortedEvents.slice(mid);
      const earlyPct =
        (earlyHalf.filter((e) => e.is_correct).length / earlyHalf.length) * 100;
      const latePct =
        (lateHalf.filter((e) => e.is_correct).length / lateHalf.length) * 100;
      const delta = Math.round(latePct - earlyPct);
      improvementDeltaPct = delta;
      if (delta >= 8) accuracyTrend = "improving";
      else if (delta <= -8) accuracyTrend = "declining";
      else accuracyTrend = "steady";
    } else {
      accuracyTrend = "steady";
    }
  } else {
    // Fallback to rolling outcomes stored in telemetryRows
    const rollingPool = input.telemetryRows.flatMap(
      (r) => r.recent_outcomes ?? []
    );
    if (rollingPool.length >= 4) {
      recentAccuracyPct = Math.round(
        (rollingPool.filter(Boolean).length / rollingPool.length) * 100
      );
      accuracyTrend = "steady";
    }
  }

  // Multi-attempt metrics from mission events
  const distinctMissionGroups = new Map<string, LearningAttemptEventRow[]>();
  for (const ev of sortedEvents) {
    const key = `${ev.world_slug}:${ev.mission_id ?? ev.topic}:${ev.level_number ?? 0}`;
    const list = distinctMissionGroups.get(key) ?? [];
    list.push(ev);
    distinctMissionGroups.set(key, list);
  }
  const avgAttemptsPerQuestion =
    distinctMissionGroups.size > 0
      ? Number((sortedEvents.length / distinctMissionGroups.size).toFixed(2))
      : totalQuestionsAttempted > 0
        ? 1
        : 0;

  let firstTrySuccessRatePct: number | null = null;
  const multiAttemptQuestions: MultiAttemptQuestionInsight[] = [];
  if (distinctMissionGroups.size > 0) {
    let firstTryWins = 0;
    for (const grp of distinctMissionGroups.values()) {
      if (grp[0]?.is_correct) firstTryWins += 1;
      const incorrectAttempts = grp.filter((g) => !g.is_correct).length;
      if (grp.length >= 2 || incorrectAttempts >= 1) {
        const last = grp[grp.length - 1];
        multiAttemptQuestions.push({
          worldSlug: last.world_slug,
          worldName: getWorldBySlug(last.world_slug)?.name ?? last.world_slug,
          levelNumber: last.level_number,
          missionId: last.mission_id ?? last.topic,
          topic: last.topic,
          attempts: grp.length,
          incorrectAttempts,
          eventuallySolved: Boolean(last.is_correct),
          lastAttemptAt: last.created_at,
        });
      }
    }
    firstTrySuccessRatePct = Math.round(
      (firstTryWins / distinctMissionGroups.size) * 100
    );
  }
  multiAttemptQuestions.sort(
    (a, b) =>
      Number(a.eventuallySolved) - Number(b.eventuallySolved) ||
      b.incorrectAttempts - a.incorrectAttempts
  );

  const learningSpeed: LearningSpeedRating =
    avgSolveTimeSeconds === null || totalQuestionsAttempted < 2
      ? "Not Enough Data"
      : avgSolveTimeSeconds <= 25
        ? "Fast"
        : avgSolveTimeSeconds <= 65
          ? "Steady"
          : "Thorough";

  const sevenDaysAgoMs = referenceMs - 7 * DAY_MS;
  const levelsCompletedLast7Days = input.progressRows.filter(
    (r) => Date.parse(r.completed_at) >= sevenDaysAgoMs
  ).length;
  const questionsAttemptedLast7Days = sortedEvents.filter(
    (e) => Date.parse(e.created_at) >= sevenDaysAgoMs
  ).length;
  const improvementSummary =
    improvementDeltaPct !== null
      ? improvementDeltaPct >= 8
        ? `Accuracy rose by +${improvementDeltaPct}% compared to your earlier attempts.`
        : improvementDeltaPct <= -8
          ? `Recent accuracy dipped by ${improvementDeltaPct}% — targeted revision can recover momentum.`
          : "Accuracy has remained steady across recent practice."
      : levelsCompletedLast7Days > 0 || questionsAttemptedLast7Days > 0
        ? `${levelsCompletedLast7Days} level(s) and ${questionsAttemptedLast7Days} recorded attempt(s) in the last 7 days.`
        : "Solve a few more missions across sessions to unlock accuracy trend tracking.";

  // 2. Chapter Assessments & Level Completion Metrics
  const totalLevelsCompleted = input.progressRows.length;
  const exploredWorldSlugs = new Set<WorldSlug>([
    ...input.progressRows.map((p) => p.world_slug),
    ...input.telemetryRows.map((t) => t.world_slug),
  ]);

  const assessmentRows = input.progressRows.filter(
    (p) =>
      p.assessment_type === "chapter_test" ||
      p.assessment_type === "stage_boss" ||
      p.level_number % 10 === 0
  );
  const chapterTestsCompleted = assessmentRows.filter(
    (p) =>
      p.assessment_type === "chapter_test" ||
      (p.level_number % 10 === 0 && p.level_number % 50 !== 0)
  ).length;
  const stageBossesCompleted = assessmentRows.filter(
    (p) => p.assessment_type === "stage_boss" || p.level_number % 50 === 0
  ).length;
  const avgAssessmentStars =
    assessmentRows.length > 0
      ? Number(
          (
            assessmentRows.reduce((acc, r) => acc + r.stars_earned, 0) /
            assessmentRows.length
          ).toFixed(2)
        )
      : null;
  const assessmentPassRatePct =
    assessmentRows.length > 0
      ? Math.round(
          (assessmentRows.filter((r) => r.stars_earned >= 2).length /
            assessmentRows.length) *
            100
        )
      : null;

  // 3. Consistency Metrics
  const consistency = computeConsistencyMetrics(
    input.progressRows,
    sortedEvents,
    input.telemetryRows,
    referenceMs,
    input.dailyGoalMinutes ?? 20
  );

  // 4. Concept Mastery Breakdown
  const conceptMetrics = buildConceptMetrics(
    input.telemetryRows,
    sortedEvents,
    referenceMs
  );
  const strongConcepts = conceptMetrics
    .filter((c) => c.classification === "strong")
    .sort((a, b) => b.masteryScore - a.masteryScore);
  const weakConcepts = conceptMetrics
    .filter((c) => c.classification === "weak")
    .sort((a, b) => a.masteryScore - b.masteryScore);
  const revisionConcepts = conceptMetrics
    .filter(
      (c) =>
        c.needsRevisionFlag &&
        (c.classification === "weak" || c.classification === "needs_revision")
    )
    .sort((a, b) => a.masteryScore - b.masteryScore);

  // 5. Question-Type Performance Breakdown
  const byQType = new Map<
    QuestionType,
    { attempts: number; correct: number; timeMs: number; timeSamples: number }
  >();
  for (const ev of sortedEvents) {
    if (!ev.question_type) continue;
    const curr = byQType.get(ev.question_type) ?? {
      attempts: 0,
      correct: 0,
      timeMs: 0,
      timeSamples: 0,
    };
    curr.attempts += 1;
    if (ev.is_correct) curr.correct += 1;
    if (ev.duration_ms > 0) {
      curr.timeMs += ev.duration_ms;
      curr.timeSamples += 1;
    }
    byQType.set(ev.question_type, curr);
  }
  const questionTypeBreakdown: QuestionTypeStat[] = Array.from(
    byQType.entries()
  ).map(([questionType, stat]) => ({
    questionType,
    attempts: stat.attempts,
    correctCount: stat.correct,
    accuracyPct: Math.round((stat.correct / stat.attempts) * 100),
    avgSolveTimeSeconds:
      stat.timeSamples > 0
        ? Math.round(stat.timeMs / stat.timeSamples / 1000)
        : null,
  }));

  // 6. Languages & Worlds Studied Profile
  const preferredSlugs = new Set<WorldSlug>();
  for (const lang of input.preferredLanguages) {
    const mapped = LANGUAGE_TO_WORLD_SLUGS[lang.trim().toLowerCase()];
    if (mapped) preferredSlugs.add(mapped);
  }

  const activeLanguageSlugs = new Set<WorldSlug>([
    ...preferredSlugs,
    ...exploredWorldSlugs,
    ...input.worldStates
      .filter((s) => s.placement_stage || s.unlocked_up_to_level > 1)
      .map((s) => s.world_slug),
  ]);

  const languagesStudied: LanguageProficiencySummary[] = Array.from(
    activeLanguageSlugs
  )
    .map((slug) => {
      const world =
        getWorldBySlug(slug) ??
        CODING_WORLDS_LIST.find((w) => w.slug === slug);
      const worldProgress = input.progressRows.filter(
        (p) => p.world_slug === slug
      );
      const worldState = input.worldStates.find((s) => s.world_slug === slug);
      const worldConcepts = conceptMetrics.filter((c) => c.worldSlug === slug);
      const attempts = worldConcepts.reduce((a, c) => a + c.attempts, 0);
      const correct = worldConcepts.reduce((a, c) => a + c.correctCount, 0);
      const accuracyPct =
        attempts > 0 ? Math.round((correct / attempts) * 100) : null;

      const totalLevels = world?.totalLevels ?? 150;
      const levelsCompleted = worldProgress.length;
      const completionPct = Math.min(
        100,
        Math.round((levelsCompleted / totalLevels) * 100)
      );

      const avgConceptMastery =
        worldConcepts.length > 0
          ? Math.round(
              worldConcepts.reduce((a, c) => a + c.masteryScore, 0) /
                worldConcepts.length
            )
          : 0;
      const masteryScore =
        attempts > 0
          ? Math.min(
              100,
              Math.round(avgConceptMastery * 0.75 + Math.min(25, levelsCompleted * 2.5))
            )
          : Math.min(40, levelsCompleted * 5);

      let readinessStage: DifficultyStage =
        worldState?.placement_stage ?? "Beginner";
      if (levelsCompleted >= 50 || (masteryScore >= 82 && levelsCompleted >= 10)) {
        readinessStage = "Advanced";
      } else if (
        levelsCompleted >= 15 ||
        (masteryScore >= 72 && levelsCompleted >= 5)
      ) {
        readinessStage = "Intermediate";
      }

      return {
        worldSlug: slug,
        worldName: world?.name ?? slug,
        category: world?.category ?? "Programming",
        preferredDuringOnboarding: preferredSlugs.has(slug),
        levelsCompleted,
        totalLevels,
        completionPct,
        placementStage: worldState?.placement_stage ?? null,
        attempts,
        accuracyPct,
        masteryScore,
        readinessStage,
      };
    })
    .sort((a, b) => b.levelsCompleted - a.levelsCompleted || b.masteryScore - a.masteryScore);

  // 7. Overall Mastery Score & Difficulty Readiness
  const meanConceptMastery =
    conceptMetrics.length > 0
      ? conceptMetrics.reduce((a, c) => a + c.masteryScore, 0) /
        conceptMetrics.length
      : null;

  const progressComponent = Math.min(100, totalLevelsCompleted * 4);
  const accuracyComponent =
    meanConceptMastery !== null
      ? meanConceptMastery
      : totalLevelsCompleted > 0
        ? 70
        : 0;
  const assessmentComponent =
    avgAssessmentStars !== null
      ? Math.round((avgAssessmentStars / 3) * 100)
      : accuracyComponent;

  const overallMasteryScore =
    totalQuestionsAttempted === 0 && totalLevelsCompleted === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            100,
            Math.round(
              accuracyComponent * 0.55 +
                progressComponent * 0.25 +
                consistency.consistencyScore * 0.1 +
                assessmentComponent * 0.1
            )
          )
        );

  const beginnerReadiness = Math.min(
    100,
    Math.round(
      totalLevelsCompleted >= 10
        ? Math.max(75, overallMasteryScore)
        : 45 + totalLevelsCompleted * 4 + (overallAccuracyPct >= 75 ? 10 : 0)
    )
  );
  const intermediateReadiness = Math.min(
    100,
    Math.round(
      overallMasteryScore * 0.65 +
        Math.min(35, totalLevelsCompleted * 1.4) -
        weakConcepts.length * 6
    )
  );
  const advancedReadiness = Math.min(
    100,
    Math.round(
      overallMasteryScore * 0.6 +
        Math.min(40, totalLevelsCompleted * 0.8) -
        weakConcepts.length * 8
    )
  );

  const stages: StageReadinessAssessment[] = [
    {
      stage: "Beginner",
      status:
        totalLevelsCompleted >= 15 && weakConcepts.length === 0
          ? "Mastered"
          : overallAccuracyPct < 60 && totalQuestionsAttempted >= 4
            ? "Needs Foundation"
            : "Ready",
      readinessScore: Math.max(0, beginnerReadiness),
      rationale:
        totalLevelsCompleted >= 15
          ? `Cleared ${totalLevelsCompleted} levels with foundational mastery.`
          : "Ideal active stage to build core syntax and debugging habits.",
    },
    {
      stage: "Intermediate",
      status:
        totalLevelsCompleted >= 50 && overallMasteryScore >= 75
          ? "Mastered"
          : intermediateReadiness >= 65 && weakConcepts.length <= 1
            ? "Ready"
            : totalLevelsCompleted >= 5 || totalQuestionsAttempted >= 6
              ? "In Progress"
              : "Needs Foundation",
      readinessScore: Math.max(0, intermediateReadiness),
      rationale:
        weakConcepts.length > 1
          ? `Resolve ${weakConcepts.length} flagged weak concepts to stabilize Intermediate readiness.`
          : intermediateReadiness >= 65
            ? "Accuracy and completion momentum meet Intermediate readiness criteria."
            : "Complete more Beginner chapters or pass a Placement Quiz to unlock readiness.",
    },
    {
      stage: "Advanced",
      status:
        advancedReadiness >= 80 && totalLevelsCompleted >= 40
          ? "Ready"
          : totalLevelsCompleted >= 20
            ? "In Progress"
            : "Needs Foundation",
      readinessScore: Math.max(0, advancedReadiness),
      rationale:
        totalLevelsCompleted >= 40 && weakConcepts.length === 0
          ? "Strong sustained mastery supports Advanced challenges."
          : "Requires broader multi-chapter completion and strong assessment performance.",
    },
  ];

  let currentRecommendedStage: DifficultyStage = "Beginner";
  if (stages[2].status === "Ready") currentRecommendedStage = "Advanced";
  else if (stages[1].status === "Ready" || stages[1].status === "Mastered")
    currentRecommendedStage = "Intermediate";

  // 8. Recommended Next Learning Activities with Explicit Rationales
  const recommendedActivities: RecommendedLearningActivity[] = [];

  for (const weak of weakConcepts.slice(0, 2)) {
    const world = getWorldBySlug(weak.worldSlug);
    const matchingLevel = world?.levels.find((l) =>
      l.concepts.some((c) => c.toLowerCase() === weak.topic.toLowerCase())
    );
    recommendedActivities.push({
      id: `revise-${weak.key}`,
      priority: "high",
      activityType: "revise_weak_concept",
      title: `Revise ${weak.topic} in ${weak.worldName}`,
      worldSlug: weak.worldSlug,
      worldName: weak.worldName,
      targetLevelNumber: matchingLevel?.levelNumber,
      topic: weak.topic,
      whyRecommended:
        weak.revisionReasons[0] ??
        `Concept accuracy is ${weak.accuracyPct}% across ${weak.attempts} attempt(s).`,
    });
  }

  // Practice previously incorrect or multi-attempt questions
  const topRetryTarget = multiAttemptQuestions.find(
    (q) => !q.eventuallySolved || q.incorrectAttempts >= 1
  );
  if (topRetryTarget && topRetryTarget.levelNumber) {
    recommendedActivities.push({
      id: `retry-${topRetryTarget.worldSlug}-${topRetryTarget.missionId}`,
      priority: !topRetryTarget.eventuallySolved ? "high" : "medium",
      activityType: "practice_incorrect_questions",
      title: `Practice missed ${topRetryTarget.topic} question`,
      worldSlug: topRetryTarget.worldSlug,
      worldName: topRetryTarget.worldName,
      targetLevelNumber: topRetryTarget.levelNumber,
      topic: topRetryTarget.topic,
      whyRecommended: topRetryTarget.eventuallySolved
        ? `Required ${topRetryTarget.attempts} attempts on Level ${topRetryTarget.levelNumber} — re-practicing reinforces recall.`
        : `Recorded incorrect attempt(s) on Level ${topRetryTarget.levelNumber} without a verified solve yet.`,
    });
  }

  for (const stale of revisionConcepts
    .filter((c) => c.classification === "needs_revision")
    .slice(0, 1)) {
    const world = getWorldBySlug(stale.worldSlug);
    const matchingLevel = world?.levels.find((l) =>
      l.concepts.some((c) => c.toLowerCase() === stale.topic.toLowerCase())
    );
    recommendedActivities.push({
      id: `stale-${stale.key}`,
      priority: "medium",
      activityType: "review_stale_concept",
      title: `Refresh ${stale.topic}`,
      worldSlug: stale.worldSlug,
      worldName: stale.worldName,
      targetLevelNumber: matchingLevel?.levelNumber,
      topic: stale.topic,
      whyRecommended:
        stale.revisionReasons[0] ?? "Spaced repetition review keeps retention sharp.",
    });
  }

  // Suggest improving language performance if a studied world lags (< 75% across >= 3 attempts)
  const strugglingLang = languagesStudied.find(
    (l) => l.attempts >= 3 && (l.accuracyPct ?? 100) < 75
  );
  if (strugglingLang) {
    recommendedActivities.push({
      id: `lang-${strugglingLang.worldSlug}`,
      priority: "medium",
      activityType: "improve_language_performance",
      title: `Boost ${strugglingLang.worldName} Fundamentals`,
      worldSlug: strugglingLang.worldSlug,
      worldName: strugglingLang.worldName,
      whyRecommended: `${strugglingLang.worldName} accuracy is ${strugglingLang.accuracyPct}% across ${strugglingLang.attempts} attempts — focused review will raise your readiness.`,
    });
  }

  // Recommend next uncompleted unlocked level, next chapter, or challenge
  const primaryWorld = languagesStudied[0];
  let recommendedNextTopic: StudentLearningProfile["recommendedNextTopic"] = null;

  if (primaryWorld) {
    const world = getWorldBySlug(primaryWorld.worldSlug);
    const state = input.worldStates.find(
      (s) => s.world_slug === primaryWorld.worldSlug
    );
    const completedSet = new Set(
      input.progressRows
        .filter((p) => p.world_slug === primaryWorld.worldSlug)
        .map((p) => p.level_number)
    );
    const nextPlayable = world?.levels.find(
      (l) => !completedSet.has(l.levelNumber)
    );
    if (nextPlayable) {
      const isChapterCheck = nextPlayable.levelNumber % 10 === 0;
      const isNewChapterStart =
        nextPlayable.levelNumber > 1 && nextPlayable.levelNumber % 10 === 1;
      const primaryReason = isChapterCheck
        ? `Level ${nextPlayable.levelNumber} is a chapter checkpoint testing your recent topics.`
        : isNewChapterStart
          ? `Unlocking Chapter ${Math.ceil(nextPlayable.levelNumber / 10)} introduces fresh ${nextPlayable.concepts[0] ?? nextPlayable.title} skills.`
          : `Next uncompleted milestone (${nextPlayable.title}) aligned with ${currentRecommendedStage} pacing.`;

      recommendedNextTopic = {
        worldSlug: primaryWorld.worldSlug,
        worldName: primaryWorld.worldName,
        topic: nextPlayable.concepts[0] ?? nextPlayable.title,
        targetLevelNumber: nextPlayable.levelNumber,
        difficulty: nextPlayable.stage ?? currentRecommendedStage,
        reason: primaryReason,
      };

      recommendedActivities.push({
        id: `next-${primaryWorld.worldSlug}-${nextPlayable.levelNumber}`,
        priority: weakConcepts.length === 0 ? "high" : "medium",
        activityType: isChapterCheck
          ? "take_chapter_assessment"
          : isNewChapterStart
            ? "explore_next_chapter"
            : "continue_learning",
        title: isChapterCheck
          ? `Take ${primaryWorld.worldName} Chapter ${Math.ceil(nextPlayable.levelNumber / 10)} Challenge`
          : isNewChapterStart
            ? `Explore Chapter ${Math.ceil(nextPlayable.levelNumber / 10)} in ${primaryWorld.worldName}`
            : `Continue ${primaryWorld.worldName}: Level ${nextPlayable.levelNumber}`,
        worldSlug: primaryWorld.worldSlug,
        worldName: primaryWorld.worldName,
        targetLevelNumber: nextPlayable.levelNumber,
        whyRecommended: primaryReason,
      });
    }

    // Encourage attempting a harder challenge when performing consistently well
    if (
      weakConcepts.length === 0 &&
      ((totalQuestionsAttempted >= 4 && overallAccuracyPct >= 85) ||
        accuracyTrend === "improving")
    ) {
      recommendedActivities.push({
        id: `challenge-${primaryWorld.worldSlug}`,
        priority: "medium",
        activityType: "attempt_challenge",
        title: `Attempt a Timed ${primaryWorld.worldName} Challenge`,
        worldSlug: primaryWorld.worldSlug,
        worldName: primaryWorld.worldName,
        targetLevelNumber:
          nextPlayable?.levelNumber ?? Math.max(1, primaryWorld.levelsCompleted),
        whyRecommended:
          accuracyTrend === "improving"
            ? `Your recent accuracy is trending upward (${recentAccuracyPct ?? overallAccuracyPct}%) — you are ready for tougher problems.`
            : `${overallAccuracyPct}% accuracy with zero weak concepts shows strong readiness for harder challenges.`,
      });
    }

    if (
      !state?.placement_stage &&
      (input.experienceLevel === "Intermediate" ||
        input.experienceLevel === "Advanced" ||
        input.experienceLevel === "Expert" ||
        (overallAccuracyPct >= 88 && totalQuestionsAttempted >= 4))
    ) {
      recommendedActivities.push({
        id: `placement-${primaryWorld.worldSlug}`,
        priority: "low",
        activityType: "take_placement",
        title: `Calibrate ${primaryWorld.worldName} Placement`,
        worldSlug: primaryWorld.worldSlug,
        worldName: primaryWorld.worldName,
        whyRecommended:
          "Your experience level or sustained high accuracy suggests you may qualify for Intermediate/Advanced chapters.",
      });
    }
  }

  if (!recommendedNextTopic && weakConcepts[0]) {
    const w = weakConcepts[0];
    const world = getWorldBySlug(w.worldSlug);
    const matchingLevel = world?.levels.find((l) =>
      l.concepts.some((c) => c.toLowerCase() === w.topic.toLowerCase())
    );
    recommendedNextTopic = {
      worldSlug: w.worldSlug,
      worldName: w.worldName,
      topic: w.topic,
      targetLevelNumber: matchingLevel?.levelNumber,
      difficulty: currentRecommendedStage,
      reason:
        w.revisionReasons[0] ??
        `Prioritizing ${w.topic} builds confidence before advancing.`,
    };
  }

  const hasSufficientData =
    totalQuestionsAttempted >= 3 || totalLevelsCompleted >= 1;

  return {
    userId: input.userId,
    generatedAt,
    hasSufficientData,
    methodology: {
      mode: "statistical-rule-based",
      description:
        "Computed using transparent statistical formulas and deterministic pedagogical rules over verified telemetry, solve duration, hint reliance, assessment outcomes, and active-day consistency. No external ML model training is claimed.",
    },
    overview: {
      overallMasteryScore,
      masteryBand: resolveMasteryBand(overallMasteryScore),
      totalQuestionsAttempted,
      totalCorrectAnswers,
      totalIncorrectAnswers,
      overallAccuracyPct,
      recentAccuracyPct,
      accuracyTrend,
      avgAttemptsPerQuestion,
      firstTrySuccessRatePct,
      totalHintsRequested,
      hintDependencyRate,
      avgSolveTimeSeconds,
      learningSpeed,
      totalStudyMinutes,
      totalLevelsCompleted,
      worldsExploredCount: exploredWorldSlugs.size,
    },
    recentActivity: {
      levelsCompletedLast7Days,
      questionsAttemptedLast7Days,
      improvementDeltaPct,
      improvementSummary,
    },
    assessments: {
      chapterTestsCompleted,
      stageBossesCompleted,
      avgAssessmentStars,
      assessmentPassRatePct,
    },
    consistency,
    languagesStudied,
    conceptMetrics,
    strongConcepts,
    weakConcepts,
    revisionConcepts,
    multiAttemptQuestions,
    questionTypeBreakdown,
    difficultyReadiness: {
      currentRecommendedStage,
      readinessScore:
        stages.find((s) => s.stage === currentRecommendedStage)
          ?.readinessScore ?? beginnerReadiness,
      declaredExperience: input.experienceLevel,
      preferredDifficultySetting:
        input.learningDifficultyPreference ?? "Adaptive",
      stages,
    },
    recommendedNextTopic,
    recommendedActivities: recommendedActivities.slice(0, 6),
  };
}
