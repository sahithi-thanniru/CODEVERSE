import type {
  DifficultyStage,
  LevelDefinition,
  MissionQuestion,
  TopicTelemetryRow,
  WorldSlug,
} from "@/types/worlds";

export type AdaptivePace = "review" | "standard" | "accelerated";

export interface WeakTopicInsight {
  topic: string;
  accuracyPct: number;
  attempts: number;
  recommendedAction: string;
}

export interface AIHintResponse {
  tier: 1 | 2 | 3;
  hint: string;
  source: "deterministic-tutor" | "ai-provider";
}

export interface AILearningProfile {
  pace: AdaptivePace;
  recommendedStage: DifficultyStage;
  weakTopics: WeakTopicInsight[];
  recommendedLevels: number[];
  summaryMessage: string;
}

/**
 * Extension point for plugging in an external LLM provider (e.g., Gemini API)
 * on the server while keeping deterministic fallback hints always available.
 */
export interface AIHintProvider {
  generateHint(params: {
    worldSlug: WorldSlug;
    mission: MissionQuestion;
    tier: 1 | 2 | 3;
    userAttempt?: string;
  }): Promise<AIHintResponse>;
}

/**
 * Generates progressive 3-tier Socratic hints for any mission type without
 * exposing raw solutions prematurely.
 */
export function getDeterministicMissionHint(
  mission: MissionQuestion,
  tier: 1 | 2 | 3
): AIHintResponse {
  if (mission.hints && mission.hints[tier - 1]) {
    return {
      tier,
      hint: mission.hints[tier - 1],
      source: "deterministic-tutor",
    };
  }

  if (mission.type === "coding_challenge") {
    const rule = mission.rules[Math.min(tier - 1, mission.rules.length - 1)];
    if (tier === 1) {
      return {
        tier,
        hint: `Focus on the structure first: ${rule?.label ?? mission.title}.`,
        source: "deterministic-tutor",
      };
    }
    if (tier === 2) {
      return {
        tier,
        hint: rule?.failureHint ?? "Check every requirement in the prompt carefully.",
        source: "deterministic-tutor",
      };
    }
    return {
      tier,
      hint: `Expected test case behavior: ${mission.testCases[0]?.inputPreview ?? ""} → ${mission.testCases[0]?.expectedOutput ?? ""}.`,
      source: "deterministic-tutor",
    };
  }

  if (mission.type === "find_error") {
    if (tier === 1) {
      return {
        tier,
        hint: "Scan line by line for syntax punctuation, operator mismatches, or missing guards.",
        source: "deterministic-tutor",
      };
    }
    if (tier === 2) {
      return {
        tier,
        hint: `Look closely around line ${mission.buggyLineNumber}.`,
        source: "deterministic-tutor",
      };
    }
    return {
      tier,
      hint: `Line ${mission.buggyLineNumber} has the bug—compare its structure against the fix choices.`,
      source: "deterministic-tutor",
    };
  }

  if (mission.type === "complete_code") {
    const blank = mission.blanks[0];
    return {
      tier,
      hint:
        tier === 1
          ? "Check the surrounding syntax and match the required keyword or operator."
          : `Blank "${blank?.label ?? "1"}" expects a token from the word bank (${mission.wordBank.slice(0, 3).join(", ")}...).`,
      source: "deterministic-tutor",
    };
  }

  return {
    tier,
    hint:
      tier === 1
        ? "Trace the code step by step and eliminate options that contradict the syntax rules."
        : "Re-read the prompt conditions and trace edge values carefully.",
    source: "deterministic-tutor",
  };
}

/**
 * Identifies weak topics from per-topic attempt telemetry.
 */
export function identifyWeakTopics(
  telemetry: TopicTelemetryRow[],
  limit = 4
): WeakTopicInsight[] {
  return telemetry
    .filter((row) => row.attempts > 0)
    .map((row) => {
      const accuracyPct = Math.round((row.correct_count / row.attempts) * 100);
      const consecutiveMisses = row.consecutive_misses ?? 0;
      return {
        topic: row.topic,
        accuracyPct,
        attempts: row.attempts,
        consecutiveMisses,
        recommendedAction:
          consecutiveMisses >= 2
            ? "Repeated mistakes detected — review core rules and examples before advancing"
            : accuracyPct < 60
              ? "Review lesson examples and replay practice missions"
              : "Reinforce with a timed challenge",
      };
    })
    .filter(
      (item) =>
        (item.attempts >= 2 && item.accuracyPct < 80) ||
        item.consecutiveMisses >= 2
    )
    .sort((a, b) => a.accuracyPct - b.accuracyPct)
    .map((item) => ({
      topic: item.topic,
      accuracyPct: item.accuracyPct,
      attempts: item.attempts,
      recommendedAction: item.recommendedAction,
    }))
    .slice(0, limit);
}

/**
 * Computes adaptive pacing and personalized next-level recommendations
 * ready for future ML/AI-driven curriculum personalization.
 */
export function buildAdaptiveLearningProfile(params: {
  telemetry: TopicTelemetryRow[];
  levels: LevelDefinition[];
  completedLevels: Set<number>;
  currentStage: DifficultyStage;
}): AILearningProfile {
  const weakTopics = identifyWeakTopics(params.telemetry);
  const totalAttempts = params.telemetry.reduce((acc, r) => acc + r.attempts, 0);
  const totalCorrect = params.telemetry.reduce(
    (acc, r) => acc + r.correct_count,
    0
  );
  const overallAccuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 100;

  let pace: AdaptivePace = "standard";
  if (totalAttempts >= 5 && overallAccuracy < 65) {
    pace = "review";
  } else if (totalAttempts >= 5 && overallAccuracy >= 90) {
    pace = "accelerated";
  }

  const weakTopicNames = new Set(weakTopics.map((w) => w.topic.toLowerCase()));
  const recommendedLevels = params.levels
    .filter((lvl) =>
      lvl.concepts.some((c) => weakTopicNames.has(c.toLowerCase()))
    )
    .map((lvl) => lvl.levelNumber)
    .slice(0, 3);

  const summaryMessage =
    pace === "review"
      ? "Adaptive Tutor recommends revisiting flagged concepts before attempting the next Chapter Test."
      : pace === "accelerated"
        ? "High accuracy detected—ready for accelerated progression or Placement Challenge."
        : "Steady mastery pace—continue clearing the next chapter nodes.";

  return {
    pace,
    recommendedStage: params.currentStage,
    weakTopics,
    recommendedLevels,
    summaryMessage,
  };
}
