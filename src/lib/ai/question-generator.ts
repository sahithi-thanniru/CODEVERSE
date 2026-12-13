import { CODING_WORLDS_LIST, getWorldBySlug } from "@/data/worlds";
import {
  extractJsonPayload,
  getAIProviderStatus,
  requestServerAI,
  sanitizeUntrustedPromptText,
  type AIProviderStatus,
} from "@/lib/ai/ai-provider";
import {
  evaluateMissionSubmission,
  type MissionSubmissionPayload,
} from "@/lib/missions/safe-evaluator";
import type {
  DifficultyStage,
  MissionQuestion,
  WorldDefinition,
  WorldSlug,
} from "@/types/worlds";

export type GeneratorQuestionCategory =
  | "multiple_choice"
  | "predict_output"
  | "find_error"
  | "complete_code"
  | "debugging_challenge"
  | "coding_problem"
  | "real_world_task"
  | "conceptual_question";

export interface QuestionValidationReport {
  valid: boolean;
  isDuplicateOfCurriculum: boolean;
  isAmbiguous: boolean;
  expectedPassVerified: boolean;
  distractorFailVerified: boolean;
  rejectionReasons: string[];
}

export interface GeneratedQuestionDraft {
  draftId: string;
  worldSlug: WorldSlug;
  worldName: string;
  difficulty: DifficultyStage;
  category: GeneratorQuestionCategory;
  topic: string;
  source: "live-ai" | "curriculum-template";
  reviewStatus: "validated_draft" | "pending_review" | "rejected";
  mission: MissionQuestion;
  validation: QuestionValidationReport;
  testCases?: {
    label: string;
    inputPreview: string;
    expectedOutput: string;
  }[];
  providerStatus: AIProviderStatus;
  fallbackNotice?: string;
}

export interface GenerateQuestionInput {
  userId: string;
  worldSlug: WorldSlug;
  difficulty: DifficultyStage;
  category: GeneratorQuestionCategory;
  topic?: string;
  seed?: number;
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function getWorldLanguageLabel(world: WorldDefinition): string {
  const existing = world.levels[0]?.missions[0]?.languageLabel;
  if (existing) return existing;
  return world.name.split(" ")[0] ?? "Code";
}

function buildVerifiedTemplateMission(
  world: WorldDefinition,
  difficulty: DifficultyStage,
  category: GeneratorQuestionCategory,
  topic: string,
  seed: number
): {
  mission: MissionQuestion;
  samplePassPayload: MissionSubmissionPayload;
  sampleFailPayload: MissionSubmissionPayload;
} {
  const langLabel = getWorldLanguageLabel(world);
  const id = `ai-draft-${world.slug}-${category}-${difficulty.toLowerCase()}-${seed}`;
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
  const isWeb =
    world.slug === "html" ||
    world.slug === "css" ||
    world.slug === "responsive-web-design";

  const stepVal = difficulty === "Beginner" ? 2 : difficulty === "Intermediate" ? 3 : 4;
  const limitVal = difficulty === "Beginner" ? 6 : difficulty === "Intermediate" ? 9 : 12;

  if (category === "predict_output") {
    let snippet = "";
    let options: string[] = [];
    let explanation = "";

    if (isPython) {
      const expected = Array.from(
        { length: Math.ceil(limitVal / stepVal) },
        (_, i) => i * stepVal
      ).join(", ");
      snippet = `nums = []\nfor i in range(0, ${limitVal}, ${stepVal}):\n    nums.append(i)\nprint(", ".join(map(str, nums)))`;
      options = [
        expected,
        `${expected}, ${limitVal}`,
        `0, 1, 2`,
        `SyntaxError`,
      ];
      explanation = `range(0, ${limitVal}, ${stepVal}) starts at 0 and steps by ${stepVal} strictly below ${limitVal}, producing "${expected}".`;
    } else if (isSql) {
      snippet = `SELECT COUNT(*) AS total_ready\nFROM modules\nWHERE mastery_score >= ${70 + stepVal};`;
      options = [
        `Number of modules with mastery_score >= ${70 + stepVal}`,
        "All rows including NULL without filtering",
        "Deletes modules below threshold",
        "Updates mastery_score values",
      ];
      explanation = `COUNT(*) combined with WHERE mastery_score >= ${70 + stepVal} counts only matching rows without modifying table data.`;
    } else if (isWeb) {
      snippet = `<section class="card" aria-label="${topic}">\n  <h2>${topic}</h2>\n</section>`;
      options = [
        `A semantic section with accessible label "${topic}" and an h2 heading`,
        "An invisible script block ignored by accessibility trees",
        "A server-side database query",
        "A CSS keyframe animation rule",
      ];
      explanation = `Using <section> with aria-label and a clear heading improves landmark accessibility and document structure.`;
    } else {
      const sum = stepVal + limitVal;
      snippet =
        world.slug === "java"
          ? `int base = ${limitVal};\nint delta = ${stepVal};\nSystem.out.println(base + delta);`
          : world.slug === "c" || world.slug === "cpp"
            ? `int base = ${limitVal};\nint delta = ${stepVal};\nprintf("%d", base + delta);`
            : `const base = ${limitVal};\nconst delta = ${stepVal};\nconsole.log(base + delta);`;
      options = [`${sum}`, `${limitVal}${stepVal}`, `${limitVal - stepVal}`, `0`];
      explanation = `Adding integer values ${limitVal} and ${stepVal} outputs ${sum}.`;
    }

    return {
      mission: {
        id,
        type: "predict_output",
        title: `${topic} Trace (${difficulty})`,
        prompt: `AI Draft (${world.name} • ${difficulty}): Analyze the ${topic} snippet below and predict what it produces.`,
        languageLabel: langLabel,
        codeSnippet: snippet,
        options,
        correctIndex: 0,
        topicTag: topic,
        explanation,
        hints: [
          `Trace values carefully from top to bottom (${topic}).`,
          `Notice the boundary or operator with ${stepVal}.`,
        ],
      },
      samplePassPayload: { selectedOptionIndex: 0 },
      sampleFailPayload: { selectedOptionIndex: 1 },
    };
  }

  if (category === "find_error" || category === "debugging_challenge") {
    const codeLines = isPython
      ? [
          `def check_${difficulty.toLowerCase()}_score(score):`,
          `    if score >= ${70 + stepVal}`,
          `        return "Ready"`,
          `    return "Review"`,
        ]
      : isSql
        ? [
            `SELECT topic, accuracy`,
            `FORM learning_telemetry`,
            `WHERE attempts >= ${stepVal};`,
          ]
        : [
            `int target = ${limitVal};`,
            `if (target = ${stepVal}) {`,
            `    return 1;`,
            `}`,
          ];

    const buggyLineNumber = 2;
    const fixOptions = isPython
      ? [
          `if score >= ${70 + stepVal}:`,
          `if score < 0:`,
          `while score == ${stepVal}:`,
          `return "Ready"`,
        ]
      : isSql
        ? [
            `FROM learning_telemetry`,
            `INTO learning_telemetry`,
            `GROUP BY topic`,
            `JOIN telemetry_logs`,
          ]
        : [
            `if (target == ${stepVal}) {`,
            `if (target < 0) {`,
            `while (target != 0) {`,
            `return 1;`,
          ];

    return {
      mission: {
        id,
        type: "find_error",
        title: `${topic} Bug Hunt (${difficulty})`,
        prompt: `AI Draft (${difficulty} Debugging): Identify the line containing the syntax/logic bug in this ${world.name} snippet and pick the verified fix.`,
        languageLabel: langLabel,
        codeLines,
        buggyLineNumber,
        fixOptions,
        correctFixIndex: 0,
        topicTag: topic,
        explanation: isPython
          ? "Python compound statements ('if') must end with ':' to introduce the indented block."
          : isSql
            ? "The SQL table source keyword is spelled 'FROM', not 'FORM'."
            : "Equality checks require '==' rather than single assignment '=' inside conditions.",
      },
      samplePassPayload: { selectedLineNumber: buggyLineNumber, selectedFixIndex: 0 },
      sampleFailPayload: { selectedLineNumber: 1, selectedFixIndex: 1 },
    };
  }

  if (category === "complete_code") {
    const blankToken = isPython
      ? "return"
      : isSql
        ? "WHERE"
        : isWeb
          ? "display"
          : "return";
    const template = isPython
      ? `def double_value(n):\n    {{b1}} n * ${stepVal}`
      : isSql
        ? `SELECT username, xp\nFROM profiles\n{{b1}} xp >= ${limitVal * 10};`
        : isWeb
          ? `.panel {\n  {{b1}}: flex;\n}`
          : `function computeScore(x) {\n  {{b1}} x * ${stepVal};\n}`;

    return {
      mission: {
        id,
        type: "complete_code",
        title: `Complete ${topic} Pattern (${difficulty})`,
        prompt: `AI Draft (${difficulty}): Fill the missing keyword in this ${world.name} snippet covering ${topic}.`,
        languageLabel: langLabel,
        codeTemplate: template,
        blanks: [
          {
            id: "b1",
            label: "Missing keyword",
            acceptedAnswers: [blankToken],
            placeholder: "keyword",
          },
        ],
        wordBank: [blankToken, "break", "SELECT", "class"].filter(
          (w, i, arr) => arr.indexOf(w) === i
        ),
        topicTag: topic,
        explanation: `'${blankToken}' completes the ${topic} statement cleanly.`,
      },
      samplePassPayload: { blankValues: { b1: blankToken } },
      sampleFailPayload: { blankValues: { b1: "invalid_tok" } },
    };
  }

  if (
    category === "coding_problem" ||
    category === "real_world_task"
  ) {
    const isTask = category === "real_world_task";
    const fnName = isTask ? "score_streak" : "sum_threshold";
    const starterCode = isPython
      ? `def ${fnName}(values):\n    # Return the total of positive values in ${topic}\n    pass`
      : world.slug === "javascript" || world.slug === "typescript" || world.slug === "react" || world.slug === "nodejs"
        ? `function ${fnName}(values) {\n  // Implement ${topic} logic cleanly\n}`
        : isSql
          ? `-- Write a query using ${topic}\nSELECT `
          : `int ${fnName}(int value) {\n  // Complete ${topic} logic\n}`;

    const solutionPreview = isPython
      ? `def ${fnName}(values):\n    total = 0\n    for v in values:\n        if v > 0:\n            total += v\n    return total`
      : world.slug === "javascript" || world.slug === "typescript" || world.slug === "react" || world.slug === "nodejs"
        ? `function ${fnName}(values) {\n  let total = 0;\n  for (const v of values) {\n    if (v > 0) total += v;\n  }\n  return total;\n}`
        : isSql
          ? `SELECT world_slug, COUNT(*) AS completed_count\nFROM world_progress\nWHERE stars_earned >= 2\nGROUP BY world_slug;`
          : `int ${fnName}(int value) {\n  if (value <= 0) return 0;\n  return value * ${stepVal};\n}`;

    const rules = isPython
      ? [
          {
            id: "def-fn",
            label: `Defines ${fnName}(values)`,
            pattern: `def\\s+${fnName}\\s*\\(`,
            failureHint: `Define function '${fnName}(values)'.`,
          },
          {
            id: "loop-check",
            label: "Iterates or filters values",
            pattern: "(for\\s+|if\\s+|sum\\s*\\()",
            failureHint: "Iterate over values and guard positive numbers.",
          },
          {
            id: "return-res",
            label: "Returns computed total",
            pattern: "\\breturn\\b",
            failureHint: "Return the computed result instead of None.",
          },
        ]
      : isSql
        ? [
            {
              id: "select",
              label: "Uses SELECT",
              pattern: "\\bSELECT\\b",
              regexFlags: "i",
              failureHint: "Start with a SELECT clause.",
            },
            {
              id: "from",
              label: "Specifies FROM table",
              pattern: "\\bFROM\\b",
              regexFlags: "i",
              failureHint: "Specify the source table with FROM.",
            },
            {
              id: "where-or-group",
              label: "Applies WHERE or GROUP BY",
              pattern: "\\b(WHERE|GROUP\\s+BY)\\b",
              regexFlags: "i",
              failureHint: "Filter or group rows using WHERE / GROUP BY.",
            },
          ]
        : [
            {
              id: "fn-decl",
              label: `Defines ${fnName}`,
              pattern: fnName,
              failureHint: `Define '${fnName}' cleanly.`,
            },
            {
              id: "guard-cond",
              label: "Handles edge condition",
              pattern: "\\b(if|for|while)\\b",
              failureHint: "Include conditional or loop logic for edge cases.",
            },
            {
              id: "ret-val",
              label: "Returns output value",
              pattern: "\\breturn\\b",
              failureHint: "Return the calculated value.",
            },
          ];

    return {
      mission: {
        id,
        type: "coding_challenge",
        title: isTask
          ? `Real-World Task: ${topic} (${difficulty})`
          : `Coding Problem: ${topic} (${difficulty})`,
        prompt: isTask
          ? `AI Draft (${difficulty} Applied Task in ${world.name}): Build a safe handler applying ${topic} while guarding against invalid/non-positive inputs.`
          : `AI Draft (${difficulty} Coding Challenge in ${world.name}): Implement ${topic} logic that processes inputs cleanly and returns the validated result.`,
        languageLabel: langLabel,
        starterCode,
        solutionPreview,
        rules,
        bannedPatterns: [
          {
            pattern: "\\bpass\\b",
            reason: "Replace starter placeholder 'pass' with working implementation.",
          },
          {
            pattern: "\\beval\\s*\\(",
            reason: "Avoid unsafe eval() calls.",
          },
        ],
        testCases: [
          {
            label: "Standard Case",
            inputPreview: isSql ? "world_progress rows (stars 1..3)" : "[2, 4, 6]",
            expectedOutput: isSql ? "Filtered per-world counts" : `${12}`,
          },
          {
            label: "Boundary Guard",
            inputPreview: isSql ? "empty filtered subset" : "[0, -3]",
            expectedOutput: isSql ? "0 rows matched" : "0",
          },
        ],
        topicTag: topic,
        explanation: `Applying ${topic} with an explicit boundary guard prevents edge-case bugs in real software.`,
      },
      samplePassPayload: { code: solutionPreview },
      sampleFailPayload: { code: starterCode },
    };
  }

  // multiple_choice / conceptual_question
  const correctIdx = seed % 2 === 0 ? 0 : 1;
  const baseChoices = [
    `It cleanly isolates ${topic} behavior so edge cases and invalid values can be verified safely.`,
    `It bypasses validation checks and silently ignores runtime boundaries.`,
    `It duplicates every module across all 26 worlds unnecessarily.`,
    `It replaces explicit conditions with unguarded eval() execution.`,
  ];
  const orderedOptions =
    correctIdx === 0
      ? baseChoices
      : [baseChoices[1], baseChoices[0], baseChoices[2], baseChoices[3]];

  return {
    mission: {
      id,
      type: "multiple_choice",
      title: `${topic} Concept Check (${difficulty})`,
      prompt: `AI Draft (${difficulty} Conceptual in ${world.name}): Which practice best applies ${topic} in maintainable ${world.name} code?`,
      languageLabel: langLabel,
      options: orderedOptions,
      correctIndex: correctIdx,
      topicTag: topic,
      explanation: `At the ${difficulty} level in ${world.name}, well-structured ${topic} handles edge cases cleanly and keeps logic verifiable.`,
    },
    samplePassPayload: { selectedOptionIndex: correctIdx },
    sampleFailPayload: { selectedOptionIndex: correctIdx === 0 ? 1 : 0 },
  };
}

/**
 * Validates any candidate generated question against ambiguity, curriculum duplication,
 * schema integrity, and safe evaluation (never uses eval()).
 */
export function validateGeneratedQuestion(params: {
  world: WorldDefinition;
  mission: MissionQuestion;
  samplePassPayload: MissionSubmissionPayload;
  sampleFailPayload: MissionSubmissionPayload;
}): QuestionValidationReport {
  const { world, mission, samplePassPayload, sampleFailPayload } = params;
  const rejectionReasons: string[] = [];

  if (!mission.title.trim() || !mission.prompt.trim() || !mission.explanation.trim()) {
    rejectionReasons.push("Missing required title, prompt, or explanation.");
  }

  // Duplicate detection against existing curriculum levels
  const normalizedPrompt = normalizeText(mission.prompt);
  let isDuplicateOfCurriculum = false;
  for (const lvl of world.levels) {
    for (const existing of lvl.missions) {
      if (normalizeText(existing.prompt) === normalizedPrompt) {
        isDuplicateOfCurriculum = true;
        break;
      }
    }
    if (isDuplicateOfCurriculum) break;
  }
  if (isDuplicateOfCurriculum) {
    rejectionReasons.push("Question duplicates an existing curriculum mission.");
  }

  // Ambiguity detection
  let isAmbiguous = false;
  if (mission.type === "multiple_choice" || mission.type === "predict_output") {
    const cleaned = mission.options.map((o) => normalizeText(o));
    if (cleaned.length < 2 || new Set(cleaned).size !== cleaned.length) {
      isAmbiguous = true;
      rejectionReasons.push("Duplicate or insufficient multiple-choice options detected.");
    }
    if (mission.correctIndex < 0 || mission.correctIndex >= mission.options.length) {
      isAmbiguous = true;
      rejectionReasons.push("correctIndex is out of option bounds.");
    }
  } else if (mission.type === "find_error") {
    const cleaned = mission.fixOptions.map((o) => normalizeText(o));
    if (cleaned.length < 2 || new Set(cleaned).size !== cleaned.length) {
      isAmbiguous = true;
      rejectionReasons.push("Duplicate or insufficient fixOptions detected.");
    }
    if (
      mission.buggyLineNumber < 1 ||
      mission.buggyLineNumber > mission.codeLines.length
    ) {
      isAmbiguous = true;
      rejectionReasons.push("buggyLineNumber is out of codeLines range.");
    }
  } else if (mission.type === "complete_code") {
    for (const b of mission.blanks) {
      if (!mission.codeTemplate.includes(`{{${b.id}}}`)) {
        isAmbiguous = true;
        rejectionReasons.push(`Missing template placeholder {{${b.id}}}.`);
      }
    }
  } else if (mission.type === "coding_challenge") {
    if (!mission.testCases.length || !mission.rules.length) {
      isAmbiguous = true;
      rejectionReasons.push("Coding challenges require non-empty rules and testCases.");
    }
  }

  // Safe evaluator cross-check (pass payload MUST pass, fail payload MUST fail)
  const passEval = evaluateMissionSubmission(mission, samplePassPayload);
  const failEval = evaluateMissionSubmission(mission, sampleFailPayload);

  if (!passEval.isCorrect) {
    rejectionReasons.push(
      `Expected solution failed safe evaluator verification: ${passEval.feedback}`
    );
  }
  if (failEval.isCorrect) {
    rejectionReasons.push(
      "Distractor/empty answer unexpectedly passed safe evaluator verification."
    );
  }

  return {
    valid: rejectionReasons.length === 0,
    isDuplicateOfCurriculum,
    isAmbiguous,
    expectedPassVerified: passEval.isCorrect,
    distractorFailVerified: !failEval.isCorrect,
    rejectionReasons,
  };
}

/**
 * Generates a validated AI draft question (never auto-published into official curriculum).
 * Uses server AI provider when configured + falls back to grounded curriculum templates,
 * always gating output through validateGeneratedQuestion().
 */
export async function generateValidatedQuestion(
  input: GenerateQuestionInput
): Promise<GeneratedQuestionDraft> {
  const world = getWorldBySlug(input.worldSlug) ?? CODING_WORLDS_LIST[0];
  const providerStatus = getAIProviderStatus();
  const stageLevels = world.levels.filter((l) => l.stage === input.difficulty);
  const matchingLevel =
    stageLevels[0] ?? world.levels[0] ?? null;
  const resolvedTopic =
    sanitizeUntrustedPromptText(input.topic ?? "", 80) ||
    matchingLevel?.concepts[0] ||
    world.name;
  const seed = Math.max(1, Math.floor(input.seed ?? 1));

  // Build deterministic verified template first so safe fallback is always ready
  const templateBundle = buildVerifiedTemplateMission(
    world,
    input.difficulty,
    input.category,
    resolvedTopic,
    seed
  );

  let chosenMission = templateBundle.mission;
  let passPayload = templateBundle.samplePassPayload;
  let failPayload = templateBundle.sampleFailPayload;
  let source: "live-ai" | "curriculum-template" = "curriculum-template";
  let fallbackNotice: string | undefined;

  if (providerStatus.configured) {
    const systemInstruction = [
      "You are CODEVERSE Curriculum Draft Generator.",
      `Generate ONE original ${input.difficulty} multiple-choice/output question in ${world.name} on topic "${resolvedTopic}".`,
      "Return ONLY valid JSON: { title: string, prompt: string, codeSnippet?: string, options: string[4], correctIndex: number, explanation: string }.",
      "Ensure all 4 options are distinct and unambiguously verified.",
    ].join("\n");

    const aiResp = await requestServerAI({
      userId: input.userId,
      operation: "question_gen",
      systemInstruction,
      userPrompt: `Category requested: ${input.category}. Seed variant: ${seed}.`,
      expectJson: true,
      maxOutputTokens: 750,
    });

    if (
      aiResp.ok &&
      aiResp.text &&
      (input.category === "multiple_choice" ||
        input.category === "predict_output" ||
        input.category === "conceptual_question")
    ) {
      try {
        const parsed = JSON.parse(extractJsonPayload(aiResp.text)) as {
          title?: string;
          prompt?: string;
          codeSnippet?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
        };
        if (
          parsed.title &&
          parsed.prompt &&
          Array.isArray(parsed.options) &&
          parsed.options.length >= 2 &&
          typeof parsed.correctIndex === "number" &&
          parsed.explanation
        ) {
          const candidateType =
            input.category === "predict_output"
              ? "predict_output"
              : "multiple_choice";
          const candidateMission: MissionQuestion =
            candidateType === "predict_output"
              ? {
                  id: `ai-live-${world.slug}-${seed}`,
                  type: "predict_output",
                  title: parsed.title.trim(),
                  prompt: parsed.prompt.trim(),
                  languageLabel: getWorldLanguageLabel(world),
                  codeSnippet: parsed.codeSnippet?.trim() || "// trace carefully",
                  options: parsed.options.map((o) => String(o).trim()),
                  correctIndex: parsed.correctIndex,
                  topicTag: resolvedTopic,
                  explanation: parsed.explanation.trim(),
                }
              : {
                  id: `ai-live-${world.slug}-${seed}`,
                  type: "multiple_choice",
                  title: parsed.title.trim(),
                  prompt: parsed.prompt.trim(),
                  languageLabel: getWorldLanguageLabel(world),
                  codeSnippet: parsed.codeSnippet?.trim(),
                  options: parsed.options.map((o) => String(o).trim()),
                  correctIndex: parsed.correctIndex,
                  topicTag: resolvedTopic,
                  explanation: parsed.explanation.trim(),
                };

          const wrongIdx = parsed.correctIndex === 0 ? 1 : 0;
          const aiValidation = validateGeneratedQuestion({
            world,
            mission: candidateMission,
            samplePassPayload: { selectedOptionIndex: parsed.correctIndex },
            sampleFailPayload: { selectedOptionIndex: wrongIdx },
          });

          if (aiValidation.valid) {
            chosenMission = candidateMission;
            passPayload = { selectedOptionIndex: parsed.correctIndex };
            failPayload = { selectedOptionIndex: wrongIdx };
            source = "live-ai";
          } else {
            fallbackNotice = `Live AI draft rejected by validator (${aiValidation.rejectionReasons[0]}); served validated curriculum draft.`;
          }
        }
      } catch {
        fallbackNotice =
          "AI response could not be parsed cleanly; served validated curriculum draft.";
      }
    } else if (!aiResp.ok && aiResp.fallbackReason) {
      fallbackNotice = aiResp.fallbackReason;
    }
  }

  const validation = validateGeneratedQuestion({
    world,
    mission: chosenMission,
    samplePassPayload: passPayload,
    sampleFailPayload: failPayload,
  });

  return {
    draftId: chosenMission.id,
    worldSlug: world.slug,
    worldName: world.name,
    difficulty: input.difficulty,
    category: input.category,
    topic: resolvedTopic,
    source,
    reviewStatus: validation.valid ? "validated_draft" : "rejected",
    mission: chosenMission,
    validation,
    testCases:
      chosenMission.type === "coding_challenge"
        ? chosenMission.testCases
        : undefined,
    providerStatus,
    fallbackNotice,
  };
}
