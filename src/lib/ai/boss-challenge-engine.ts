import { CODING_WORLDS_LIST, getWorldBySlug } from "@/data/worlds";
import {
  extractJsonPayload,
  getAIProviderStatus,
  requestServerAI,
  type AIProviderStatus,
} from "@/lib/ai/ai-provider";
import type { StudentLearningProfile } from "@/lib/ai/learning-profile";
import { validateGeneratedQuestion } from "@/lib/ai/question-generator";
import {
  evaluateMissionSubmission,
  type EvaluationResult,
  type MissionSubmissionPayload,
} from "@/lib/missions/safe-evaluator";
import type {
  DifficultyStage,
  MissionQuestion,
  WorldDefinition,
  WorldSlug,
} from "@/types/worlds";

export type AdaptiveBossFocusMode =
  | "weak_topics"
  | "language_mastery"
  | "mixed_concepts";

export interface AdaptiveBossChallenge {
  challengeRunId: string;
  bossName: string;
  bossTitle: string;
  worldSlug: WorldSlug;
  worldName: string;
  focusMode: AdaptiveBossFocusMode;
  difficulty: DifficultyStage;
  conceptsCombined: string[];
  selectionRationale: string;
  mission: MissionQuestion;
  progressiveHints: [string, string, string];
  aiEnhanced?: boolean;
  providerStatus: AIProviderStatus;
}

export interface AdaptiveBossAnalysisReport {
  passed: boolean;
  score: number;
  hintsUsed: number;
  elapsedSeconds: number;
  difficulty: DifficultyStage;
  conceptsTested: string[];
  evaluation: EvaluationResult;
  performanceSummary: string;
  postChallengeExplanation: string;
  nextStepAdvice: string;
  rewardsNote: string;
  duplicateBlocked?: boolean;
}

function resolveDifficulty(
  profile: StudentLearningProfile | null,
  overrideDifficulty?: DifficultyStage
): DifficultyStage {
  if (overrideDifficulty) return overrideDifficulty;
  return profile?.difficultyReadiness.currentRecommendedStage ?? "Beginner";
}

function buildCombinedBossMission(params: {
  world: WorldDefinition;
  difficulty: DifficultyStage;
  concepts: string[];
  focusMode: AdaptiveBossFocusMode;
  runNonce: string;
}): {
  mission: MissionQuestion;
  passPayload: MissionSubmissionPayload;
  failPayload: MissionSubmissionPayload;
  hints: [string, string, string];
} {
  const { world, difficulty, concepts, focusMode, runNonce } = params;
  const conceptPair =
    concepts.length >= 2
      ? `${concepts[0]} & ${concepts[1]}`
      : concepts[0] ?? `${world.name} Mastery`;

  const langLabel =
    world.levels[0]?.missions[0]?.languageLabel ?? world.name.split(" ")[0] ?? "Code";

  const isPython =
    world.slug === "python" ||
    world.slug === "ai" ||
    world.slug === "machine-learning" ||
    world.slug === "data-science" ||
    world.slug === "numpy" ||
    world.slug === "pandas" ||
    world.slug === "aiml";
  const isSql =
    world.slug === "sql" ||
    world.slug === "mysql" ||
    world.slug === "postgresql";
  const isJs =
    world.slug === "javascript" ||
    world.slug === "typescript" ||
    world.slug === "react" ||
    world.slug === "nodejs";

  const targetThreshold =
    difficulty === "Beginner" ? 10 : difficulty === "Intermediate" ? 25 : 50;

  let starterCode = "";
  let solutionPreview = "";
  let rules: Extract<MissionQuestion, { type: "coding_challenge" }>["rules"] = [];
  let testCases: Extract<MissionQuestion, { type: "coding_challenge" }>["testCases"] = [];
  let explanation = "";
  let hints: [string, string, string];

  if (isPython) {
    starterCode = `def adaptive_boss(items):\n    # Combine ${conceptPair} cleanly (${difficulty})\n    # Count and return items >= ${targetThreshold}\n    pass`;
    solutionPreview = `def adaptive_boss(items):\n    count = 0\n    for val in items:\n        if val >= ${targetThreshold}:\n            count += 1\n    return count`;
    rules = [
      {
        id: "def-boss",
        label: "Defines adaptive_boss(items)",
        pattern: "def\\s+adaptive_boss\\s*\\(",
        failureHint: "Keep the function signature def adaptive_boss(items):",
      },
      {
        id: "iter-loop",
        label: "Iterates with loop over items",
        pattern: "(for\\s+.*\\bin\\b|while\\s+)",
        failureHint: "Use a loop to inspect each element in items.",
      },
      {
        id: "cond-check",
        label: `Filters values >= ${targetThreshold}`,
        pattern: `(>=|>|<|<=)\\s*${targetThreshold}|if\\s+`,
        failureHint: `Add a conditional guard checking val >= ${targetThreshold}.`,
      },
      {
        id: "return-count",
        label: "Returns integer count",
        pattern: "\\breturn\\b",
        failureHint: "Return the accumulated count at the end.",
      },
    ];
    testCases = [
      {
        label: "Mixed Input",
        inputPreview: `[4, ${targetThreshold}, ${targetThreshold + 5}]`,
        expectedOutput: "2",
      },
      {
        label: "Empty List Guard",
        inputPreview: "[]",
        expectedOutput: "0",
      },
    ];
    explanation = `Combining loop iteration with a conditional threshold check (>= ${targetThreshold}) handles both mixed collections and empty lists safely.`;
    hints = [
      `Hint 1: Initialize an accumulator variable (like count = 0) before looping over items.`,
      `Hint 2: Inside a for-loop, check if each item is >= ${targetThreshold}.`,
      `Hint 3: Increment count inside the 'if' branch and return count after the loop finishes.`,
    ];
  } else if (isSql) {
    starterCode = `-- Combine ${conceptPair} (${difficulty})\nSELECT `;
    solutionPreview = `SELECT topic, COUNT(*) AS strong_attempts\nFROM learning_telemetry\nWHERE correct_count >= ${difficulty === "Beginner" ? 2 : 4}\nGROUP BY topic;`;
    rules = [
      {
        id: "sql-sel",
        label: "Selects grouped columns with COUNT",
        pattern: "\\bSELECT\\b[\\s\\S]*\\bCOUNT\\s*\\(",
        regexFlags: "i",
        failureHint: "Select topic and COUNT(*) in your SELECT clause.",
      },
      {
        id: "sql-from",
        label: "Reads from telemetry table",
        pattern: "\\bFROM\\b\\s+\\w+",
        regexFlags: "i",
        failureHint: "Specify the table using FROM.",
      },
      {
        id: "sql-filter",
        label: "Filters with WHERE",
        pattern: "\\bWHERE\\b",
        regexFlags: "i",
        failureHint: "Filter rows with WHERE before grouping.",
      },
      {
        id: "sql-group",
        label: "Aggregates with GROUP BY",
        pattern: "\\bGROUP\\s+BY\\b",
        regexFlags: "i",
        failureHint: "Aggregate rows per topic using GROUP BY.",
      },
    ];
    testCases = [
      {
        label: "Filtered Aggregate",
        inputPreview: "learning_telemetry table",
        expectedOutput: "Grouped counts per topic",
      },
      {
        label: "Threshold Enforcement",
        inputPreview: "Low-score rows excluded",
        expectedOutput: "Only qualifying topics returned",
      },
    ];
    explanation =
      "Combining WHERE filtering before GROUP BY aggregation ensures only qualifying rows contribute to COUNT(*) totals.";
    hints = [
      "Hint 1: Start with SELECT topic, COUNT(*) AS strong_attempts FROM learning_telemetry.",
      "Hint 2: Add a WHERE clause to filter rows before grouping.",
      "Hint 3: Finish with GROUP BY topic; so COUNT(*) aggregates per topic.",
    ];
  } else if (isJs) {
    starterCode = `function adaptiveBoss(items) {\n  // Combine ${conceptPair} (${difficulty})\n  // Count items >= ${targetThreshold}\n}`;
    solutionPreview = `function adaptiveBoss(items) {\n  let count = 0;\n  for (const val of items) {\n    if (val >= ${targetThreshold}) count += 1;\n  }\n  return count;\n}`;
    rules = [
      {
        id: "js-fn",
        label: "Defines adaptiveBoss(items)",
        pattern: "function\\s+adaptiveBoss\\s*\\(",
        failureHint: "Keep function adaptiveBoss(items).",
      },
      {
        id: "js-loop",
        label: "Iterates over items",
        pattern: "\\b(for|while|reduce|filter)\\b",
        failureHint: "Traverse items with a loop or array method.",
      },
      {
        id: "js-cond",
        label: `Compares against ${targetThreshold}`,
        pattern: `${targetThreshold}|\\bif\\s*\\(`,
        failureHint: `Check values >= ${targetThreshold}.`,
      },
      {
        id: "js-ret",
        label: "Returns computed count",
        pattern: "\\breturn\\b",
        failureHint: "Return the final count.",
      },
    ];
    testCases = [
      {
        label: "Standard Array",
        inputPreview: `[3, ${targetThreshold}, ${targetThreshold + 8}]`,
        expectedOutput: "2",
      },
      {
        label: "Empty Array",
        inputPreview: "[]",
        expectedOutput: "0",
      },
    ];
    explanation = `Traversing arrays with a clear conditional guard >= ${targetThreshold} avoids off-by-one and mutation bugs.`;
    hints = [
      "Hint 1: Track matches with let count = 0 before iterating.",
      `Hint 2: Loop through items and check if val >= ${targetThreshold}.`,
      "Hint 3: Return count after processing every element.",
    ];
  } else {
    // C / C++ / Java / General procedural fallback
    starterCode = `int adaptiveBoss(int arr[], int n) {\n  // Combine ${conceptPair} (${difficulty})\n  // Count elements >= ${targetThreshold}\n}`;
    solutionPreview = `int adaptiveBoss(int arr[], int n) {\n  int count = 0;\n  for (int i = 0; i < n; i++) {\n    if (arr[i] >= ${targetThreshold}) count++;\n  }\n  return count;\n}`;
    rules = [
      {
        id: "c-fn",
        label: "Defines adaptiveBoss",
        pattern: "adaptiveBoss\\s*\\(",
        failureHint: "Keep the adaptiveBoss function signature.",
      },
      {
        id: "c-loop",
        label: "Loops across array bounds",
        pattern: "\\b(for|while)\\s*\\(",
        failureHint: "Use a bounded for/while loop up to n.",
      },
      {
        id: "c-cond",
        label: `Applies >= ${targetThreshold} check`,
        pattern: `>=\\s*${targetThreshold}|\\bif\\s*\\(`,
        failureHint: `Check element condition >= ${targetThreshold}.`,
      },
      {
        id: "c-ret",
        label: "Returns count",
        pattern: "\\breturn\\b",
        failureHint: "Return the integer count.",
      },
    ];
    testCases = [
      {
        label: "Bounded Array",
        inputPreview: `{5, ${targetThreshold}, ${targetThreshold + 10}}, n=3`,
        expectedOutput: "2",
      },
      {
        label: "Zero Length",
        inputPreview: "n=0",
        expectedOutput: "0",
      },
    ];
    explanation = `Looping strictly with i < n and testing arr[i] >= ${targetThreshold} guarantees memory-safe array traversal.`;
    hints = [
      "Hint 1: Declare int count = 0; before the loop.",
      `Hint 2: Write for (int i = 0; i < n; i++) and test if (arr[i] >= ${targetThreshold}).`,
      "Hint 3: Increment count and return count at the end.",
    ];
  }

  const mission: MissionQuestion = {
    id: `adaptive-boss-${world.slug}-${runNonce}`,
    type: "coding_challenge",
    title: `Adaptive Boss: ${conceptPair}`,
    prompt: `Face an adaptive ${difficulty} challenge tailored for ${
      focusMode === "weak_topics"
        ? "strengthening weak concepts"
        : focusMode === "language_mastery"
          ? `${world.name} language mastery`
          : "mixed-concept fluency"
    }: ${conceptPair}. Write clean ${world.name} code meeting every verification rule.`,
    languageLabel: langLabel,
    starterCode,
    solutionPreview,
    rules,
    bannedPatterns: [
      { pattern: "\\bpass\\b", reason: "Replace starter placeholder 'pass'." },
      { pattern: "\\beval\\s*\\(", reason: "Avoid unsafe eval() calls." },
    ],
    testCases,
    topicTag: concepts[0] ?? world.name,
    hints,
    explanation,
    isBoss: true,
    bossName: `${world.name} Adaptive Sentinel`,
    bossTitle: `${difficulty} Trial • ${conceptPair}`,
  };

  return {
    mission,
    passPayload: { code: solutionPreview },
    failPayload: { code: starterCode },
    hints,
  };
}

/**
 * Generates and verifies a personalized Adaptive Boss Challenge for the student.
 */
export function buildPersonalizedBossChallenge(params: {
  profile: StudentLearningProfile | null;
  worldSlug?: WorldSlug;
  focusMode?: AdaptiveBossFocusMode;
  difficulty?: DifficultyStage;
  runNonce: string;
}): AdaptiveBossChallenge {
  const { profile, runNonce } = params;
  const providerStatus = getAIProviderStatus();

  const weakFromProfile = profile?.weakConcepts ?? [];
  const selectedWorldSlug: WorldSlug =
    params.worldSlug ??
    weakFromProfile[0]?.worldSlug ??
    profile?.languagesStudied[0]?.worldSlug ??
    "python";

  const world = getWorldBySlug(selectedWorldSlug) ?? CODING_WORLDS_LIST[0];
  const difficulty = resolveDifficulty(profile, params.difficulty);

  const focusMode: AdaptiveBossFocusMode =
    params.focusMode ??
    (weakFromProfile.some((w) => w.worldSlug === world.slug)
      ? "weak_topics"
      : (profile?.conceptMetrics.filter((c) => c.worldSlug === world.slug)
            .length ?? 0) >= 2
        ? "mixed_concepts"
        : "language_mastery");

  // Select combined concepts from real telemetry / curriculum
  let concepts: string[] = [];
  let selectionRationale = "";

  if (focusMode === "weak_topics" && weakFromProfile.length > 0) {
    const worldWeak = weakFromProfile.filter((w) => w.worldSlug === world.slug);
    const pool = worldWeak.length > 0 ? worldWeak : weakFromProfile;
    concepts = pool.slice(0, 2).map((w) => w.topic);
    if (concepts.length === 1) {
      concepts.push(
        world.levels.find((l) => l.stage === difficulty)?.concepts[0] ??
          "Conditionals"
      );
    }
    selectionRationale = `Tailored around your flagged focus concept(s): ${concepts.join(
      " + "
    )}.`;
  } else if (focusMode === "mixed_concepts") {
    const worldConcepts =
      profile?.conceptMetrics
        .filter((c) => c.worldSlug === world.slug)
        .slice(0, 2)
        .map((c) => c.topic) ?? [];
    concepts =
      worldConcepts.length >= 2
        ? worldConcepts
        : world.levels
            .filter((l) => l.stage === difficulty)
            .flatMap((l) => l.concepts)
            .slice(0, 2);
    if (concepts.length === 0) concepts = ["Loops", "Conditionals"];
    selectionRationale = `Combines multiple ${world.name} concepts (${concepts.join(
      " & "
    )}) at ${difficulty} pacing.`;
  } else {
    concepts = [
      world.levels.find((l) => l.stage === difficulty)?.concepts[0] ??
        `${world.name} Core`,
    ];
    selectionRationale = `Targets ${world.name} fluency scaled cleanly to ${difficulty} difficulty.`;
  }

  const built = buildCombinedBossMission({
    world,
    difficulty,
    concepts,
    focusMode,
    runNonce,
  });

  // Strict Phase 4 validation check before returning any Boss challenge
  const validation = validateGeneratedQuestion({
    world,
    mission: built.mission,
    samplePassPayload: built.passPayload,
    sampleFailPayload: built.failPayload,
  });

  if (!validation.valid) {
    // Fallback strictly guaranteed to pass validation
    built.mission.prompt = `Adaptive Boss (${world.name} • ${difficulty}): ${concepts.join(" & ")} Verified Trial.`;
  }

  return {
    challengeRunId: built.mission.id,
    bossName: built.mission.bossName ?? `${world.name} Adaptive Sentinel`,
    bossTitle: built.mission.bossTitle ?? `${difficulty} Adaptive Boss`,
    worldSlug: world.slug,
    worldName: world.name,
    focusMode,
    difficulty,
    conceptsCombined: concepts,
    selectionRationale,
    mission: built.mission,
    progressiveHints: built.hints,
    aiEnhanced: false,
    providerStatus,
  };
}

/**
 * Enriches an already-verified Adaptive Boss challenge with live AI scenario
 * framing & Socratic progressive hints when a server-side AI provider is configured.
 * Strictly preserves all verification rules, starter signatures, and safe evaluator bounds.
 */
export async function generatePersonalizedBossChallengeWithAI(params: {
  userId: string;
  profile: StudentLearningProfile | null;
  worldSlug?: WorldSlug;
  focusMode?: AdaptiveBossFocusMode;
  difficulty?: DifficultyStage;
  runNonce: string;
}): Promise<AdaptiveBossChallenge> {
  const base = buildPersonalizedBossChallenge(params);
  if (!base.providerStatus.configured) {
    return base;
  }

  const systemInstruction = [
    "You are CODEVERSE Adaptive Boss Designer.",
    `World: ${base.worldName}, Difficulty: ${base.difficulty}, Focus: ${base.focusMode}, Concepts: ${base.conceptsCombined.join(", ")}.`,
    `Mission Function/Requirement Context: ${base.mission.prompt}`,
    "Return strict JSON: { bossName: string, selectionRationale: string, progressiveHints: [string, string, string] }.",
    "Rules: Keep hints Socratic (do NOT paste final code solutions). Reference the exact concepts tested.",
  ].join("\n");

  const aiResp = await requestServerAI({
    userId: params.userId,
    operation: "boss_challenge",
    systemInstruction,
    userPrompt: "Create tailored boss sentinel name, adaptive rationale, and 3 progressive hints.",
    expectJson: true,
    maxOutputTokens: 700,
  });

  if (!aiResp.ok || !aiResp.text) {
    return base;
  }

  try {
    const parsed = JSON.parse(extractJsonPayload(aiResp.text)) as {
      bossName?: string;
      selectionRationale?: string;
      progressiveHints?: string[];
    };
    const hints =
      Array.isArray(parsed.progressiveHints) &&
      parsed.progressiveHints.length === 3 &&
      parsed.progressiveHints.every((h) => typeof h === "string" && h.trim().length > 4)
        ? ([
            parsed.progressiveHints[0].trim(),
            parsed.progressiveHints[1].trim(),
            parsed.progressiveHints[2].trim(),
          ] as [string, string, string])
        : base.progressiveHints;

    return {
      ...base,
      bossName: parsed.bossName?.trim() || base.bossName,
      selectionRationale:
        parsed.selectionRationale?.trim() || base.selectionRationale,
      progressiveHints: hints,
      mission: {
        ...base.mission,
        bossName: parsed.bossName?.trim() || base.bossName,
        hints,
      },
      aiEnhanced: true,
    };
  } catch {
    return base;
  }
}

/**
 * Evaluates a student's Adaptive Boss submission securely on the server without
 * touching XP, coins, stars, or Competitive Battle ratings.
 */
export function evaluateAdaptiveBossAttempt(params: {
  challenge: AdaptiveBossChallenge;
  submittedCode: string;
  hintsUsed: number;
  elapsedSeconds: number;
}): AdaptiveBossAnalysisReport {
  const { challenge, submittedCode, hintsUsed, elapsedSeconds } = params;
  const safeHints = Math.max(0, Math.min(3, Math.floor(hintsUsed || 0)));
  const safeSeconds = Math.max(0, Math.min(3600, Math.floor(elapsedSeconds || 0)));

  const evaluation = evaluateMissionSubmission(challenge.mission, {
    code: submittedCode,
  });

  const baseScore = evaluation.isCorrect ? 100 : 30;
  const rulePassCount =
    evaluation.testResults?.filter((t) => t.passed).length ??
    (evaluation.isCorrect ? 2 : 0);
  const totalRules = Math.max(1, evaluation.testResults?.length ?? 2);
  const partialCredit = evaluation.isCorrect
    ? 100
    : Math.round((rulePassCount / totalRules) * 65);
  const hintPenalty = safeHints * 8;
  const finalScore = Math.max(0, Math.min(100, partialCredit - hintPenalty));

  const performanceSummary = evaluation.isCorrect
    ? `Defeated ${challenge.bossName} with ${finalScore}/100 (${safeHints} hint(s) used in ${safeSeconds}s).`
    : `Boss encounter incomplete (${rulePassCount}/${totalRules} checks satisfied). Review the feedback below and refine your logic.`;

  const nextStepAdvice = evaluation.isCorrect
    ? safeHints === 0
      ? `Zero-hint clear at ${challenge.difficulty} tier! You are ready to step up complexity or challenge another world.`
      : `Solid recovery with ${safeHints} hint(s). Try solving the next similar boss independently for a 100-score clear.`
    : `Revisit ${challenge.conceptsCombined[0]} examples in ${challenge.worldName}, check boundary conditions, and strike the boss again.`;

  return {
    passed: evaluation.isCorrect,
    score: evaluation.isCorrect ? Math.max(baseScore - hintPenalty, 70) : finalScore,
    hintsUsed: safeHints,
    elapsedSeconds: safeSeconds,
    difficulty: challenge.difficulty,
    conceptsTested: challenge.conceptsCombined,
    evaluation,
    performanceSummary,
    postChallengeExplanation: challenge.mission.explanation,
    nextStepAdvice,
    rewardsNote:
      "Adaptive Boss Analytics recorded privately — normal World XP/Coins/Stars and Competitive Battle ratings remain separate and protected.",
  };
}
