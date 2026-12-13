import { CODING_WORLDS_LIST, getLevelFromWorld, getWorldBySlug } from "@/data/worlds";
import {
  extractJsonPayload,
  getAIProviderStatus,
  requestServerAI,
  sanitizeUntrustedPromptText,
  type AIProviderStatus,
} from "@/lib/ai/ai-provider";
import type { StudentLearningProfile } from "@/lib/ai/learning-profile";
import type { LevelDefinition, WorldDefinition, WorldSlug } from "@/types/worlds";

export type TutorIntent =
  | "explain_concept"
  | "debug_code"
  | "give_hint"
  | "real_world_examples"
  | "test_understanding";

export type TutorTeachingMode =
  | "beginner"
  | "interview"
  | "practical"
  | "exam";

export interface TutorConversationMessage {
  role: "student" | "tutor";
  content: string;
}

export interface TutorLineExplanation {
  lineNumber: number;
  code: string;
  explanation: string;
}

export interface TutorDiagnosticFinding {
  lineNumber?: number;
  issue: string;
  whyItOccurs: string;
  suggestedFix: string;
}

export interface TutorUnderstandingCheck {
  questionId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TutorResponsePayload {
  ok: boolean;
  source: "live-ai" | "curriculum-tutor";
  providerStatus: AIProviderStatus;
  worldSlug: WorldSlug;
  worldName: string;
  matchedLevelNumber: number | null;
  matchedTopic: string;
  teachingMode: TutorTeachingMode;
  intent: TutorIntent;
  headline: string;
  reply: string;
  lineByLineBreakdown?: TutorLineExplanation[];
  codeExample?: {
    title: string;
    code: string;
    caption: string;
  };
  diagnostics?: TutorDiagnosticFinding[];
  hints?: string[];
  realWorldUses?: string[];
  followUpQuestion?: TutorUnderstandingCheck;
  followUpSuggestions: string[];
  personalizationNote: string;
  fallbackNotice?: string;
}

export interface TutorRequestInput {
  userId: string;
  worldSlug: WorldSlug;
  chapterNumber?: number;
  levelNumber?: number;
  intent: TutorIntent;
  teachingMode: TutorTeachingMode;
  prompt: string;
  submittedCode?: string;
  hintTier?: 1 | 2 | 3;
  history?: TutorConversationMessage[];
  learningProfile?: StudentLearningProfile | null;
}

const MODE_LABELS: Record<TutorTeachingMode, string> = {
  beginner: "Beginner Mode",
  interview: "Interview Preparation",
  practical: "Practical Developer Mode",
  exam: "Exam Preparation",
};

const REAL_WORLD_APPS_BY_CATEGORY: Record<string, string[]> = {
  Programming: [
    "Backend automation scripts, CLI tools, and API data pipelines",
    "Game state loops, validation rules, and algorithmic problem solving",
    "Embedded/systems control flow and memory-safe computation",
  ],
  "Web Development": [
    "Interactive user interfaces, single-page applications, and form validation",
    "Accessible semantic page layouts and responsive dashboards",
    "REST/RPC client-server state synchronization in production web apps",
  ],
  Databases: [
    "Querying e-commerce orders, analytics dashboards, and user ledgers",
    "Joining relational tables cleanly while preserving referential integrity",
    "Filtering and aggregating high-volume telemetry records safely",
  ],
  "Computer Science": [
    "Search ranking, autocomplete tries, and shortest-path routing",
    "Version control branching/merging workflows in engineering teams",
    "Modular object-oriented domain modeling and reusable libraries",
  ],
  "Advanced Technology": [
    "Data cleaning, feature extraction, and vectorized numerical computing",
    "Model evaluation pipelines, accuracy diagnostics, and decision support",
    "Predictive analytics dashboards over historical time-series logs",
  ],
};

function findBestMatchingLevel(
  world: WorldDefinition,
  query: string,
  levelNumber?: number,
  chapterNumber?: number
): LevelDefinition | null {
  if (levelNumber) {
    const exact = getLevelFromWorld(world, levelNumber);
    if (exact) return exact;
  }

  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9_+.#-]+/)
    .filter((t) => t.length >= 3);

  let best: { lvl: LevelDefinition; score: number } | null = null;
  for (const lvl of world.levels) {
    if (
      chapterNumber &&
      (lvl.chapterNumber ?? Math.ceil(lvl.levelNumber / 10)) !== chapterNumber
    ) {
      continue;
    }
    const haystack = `${lvl.title} ${lvl.subtitle} ${lvl.concepts.join(" ")} ${
      lvl.lesson?.summary ?? ""
    }`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += 2;
      if (lvl.concepts.some((c) => c.toLowerCase().includes(tok))) score += 3;
    }
    if (!best || score > best.score) {
      best = { lvl, score };
    }
  }

  if (best && best.score > 0) return best.lvl;
  if (chapterNumber) {
    const inChap = world.levels.find(
      (l) => (l.chapterNumber ?? Math.ceil(l.levelNumber / 10)) === chapterNumber
    );
    if (inChap) return inChap;
  }
  return world.levels[0] ?? null;
}

/**
 * Deterministic static code inspector identifying common syntax/logic issues
 * cleanly across supported languages without executing code or editing user input.
 */
export function inspectSubmittedCodeStatically(
  code: string,
  worldSlug: WorldSlug
): {
  diagnostics: TutorDiagnosticFinding[];
  lineByLine: TutorLineExplanation[];
} {
  const lines = code.split(/\r?\n/);
  const diagnostics: TutorDiagnosticFinding[] = [];
  const lineByLine: TutorLineExplanation[] = [];

  const isPy =
    worldSlug === "python" ||
    worldSlug === "ai" ||
    worldSlug === "machine-learning" ||
    worldSlug === "data-science" ||
    worldSlug === "numpy" ||
    worldSlug === "pandas" ||
    worldSlug === "aiml";
  const isBraceLang =
    worldSlug === "c" ||
    worldSlug === "cpp" ||
    worldSlug === "java" ||
    worldSlug === "javascript" ||
    worldSlug === "typescript" ||
    worldSlug === "react" ||
    worldSlug === "nodejs";
  const isSql =
    worldSlug === "sql" || worldSlug === "mysql" || worldSlug === "postgresql";

  let openBraces = 0;
  let openParens = 0;

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const trimmed = rawLine.trim();

    if (trimmed) {
      for (const ch of trimmed) {
        if (ch === "{") openBraces += 1;
        if (ch === "}") openBraces -= 1;
        if (ch === "(") openParens += 1;
        if (ch === ")") openParens -= 1;
      }

      // Line-by-line intuition
      let desc = "Executes expression or statement";
      if (trimmed.startsWith("#") || trimmed.startsWith("//") || trimmed.startsWith("--")) {
        desc = "Comment line documenting intent (ignored at runtime)";
      } else if (/^(def |function |public |int main|void )/.test(trimmed)) {
        desc = "Defines a function or method entry block";
      } else if (/^(for |while |for\s*\(|while\s*\()/.test(trimmed)) {
        desc = "Starts an iteration loop repeating the indented/braced body";
      } else if (/^(if |elif |else if|else)/.test(trimmed)) {
        desc = "Evaluates a conditional branch";
      } else if (/^return\b/.test(trimmed)) {
        desc = "Returns the computed result back to the caller";
      } else if (/^(SELECT|FROM|WHERE|JOIN|GROUP BY|ORDER BY)\b/i.test(trimmed)) {
        desc = "SQL query clause shaping which rows/columns are retrieved";
      } else if (/(=|print\(|console\.log|printf|System\.out)/.test(trimmed)) {
        desc = /print\(|console\.log|printf|System\.out/.test(trimmed)
          ? "Outputs formatted values to standard output"
          : "Assigns or updates a variable binding in memory";
      }

      if (lineByLine.length < 18) {
        lineByLine.push({
          lineNumber: lineNum,
          code: rawLine,
          explanation: desc,
        });
      }

      // Static bug patterns
      if (isPy) {
        if (
          /^(if|elif|else|for|while|def|class)\b/.test(trimmed) &&
          !trimmed.endsWith(":") &&
          !trimmed.includes("#")
        ) {
          diagnostics.push({
            lineNumber: lineNum,
            issue: `Missing colon ':' at end of Python block header`,
            whyItOccurs: "Python requires ':' to introduce indented blocks.",
            suggestedFix: `Append ':' to line ${lineNum} and indent the block underneath.`,
          });
        }
        if (/^\s*(if|elif|while)\s+.*[^=!<>]=[^=].*/.test(rawLine)) {
          diagnostics.push({
            lineNumber: lineNum,
            issue: "Single '=' used inside a condition instead of '=='",
            whyItOccurs: "'=' performs assignment; '==' compares values.",
            suggestedFix: "Replace '=' with '==' inside the condition check.",
          });
        }
      }

      if (isBraceLang) {
        if (/^\s*(if|while)\s*\([^)]*[^=!<>]=[^=][^)]*\)/.test(rawLine)) {
          diagnostics.push({
            lineNumber: lineNum,
            issue: "Assignment '=' inside conditional expression",
            whyItOccurs:
              "Using '=' assigns instead of testing equality ('==' or '===').",
            suggestedFix: "Use '==' (or '===' in JS/TS) for comparison.",
          });
        }
        if (
          (worldSlug === "c" || worldSlug === "cpp" || worldSlug === "java") &&
          !/^(#|\/\/|\/\*|\*|public class|class |for\s*\(|if\s*\(|else|while\s*\(|int main|void )/.test(
            trimmed
          ) &&
          !trimmed.endsWith(";") &&
          !trimmed.endsWith("{") &&
          !trimmed.endsWith("}")
        ) {
          diagnostics.push({
            lineNumber: lineNum,
            issue: "Possible missing semicolon ';'",
            whyItOccurs:
              "C, C++, and Java require ';' to terminate statements.",
            suggestedFix: `Check if line ${lineNum} needs a trailing ';'.`,
          });
        }
      }

      if (isSql) {
        if (/\bFORM\s+[a-zA-Z_]+/i.test(trimmed)) {
          diagnostics.push({
            lineNumber: lineNum,
            issue: "Possible SQL keyword typo 'FORM' instead of 'FROM'",
            whyItOccurs:
              "SQL table sources require the keyword 'FROM', not 'FORM'.",
            suggestedFix: `Replace 'FORM' with 'FROM' on line ${lineNum}.`,
          });
        }
        if (/\bSELECT\s+\*(?:\s|,|$)/i.test(trimmed)) {
          diagnostics.push({
            lineNumber: lineNum,
            issue: "Using SELECT * in SQL query",
            whyItOccurs:
              "Selecting explicit column names avoids fragile schemas and extra IO.",
            suggestedFix: "List the exact columns you need instead of '*'.",
          });
        }
      }
    }
  });

  if (openBraces !== 0) {
    diagnostics.push({
      issue:
        openBraces > 0
          ? "Unclosed curly brace '{'"
          : "Extra closing curly brace '}'",
      whyItOccurs: "Block delimiters '{' and '}' must balance cleanly.",
      suggestedFix: "Match every opening '{' with a corresponding '}'.",
    });
  }
  if (openParens !== 0) {
    diagnostics.push({
      issue: "Unbalanced parentheses '(' / ')'",
      whyItOccurs: "An expression or function call has unmatched parentheses.",
      suggestedFix: "Verify every '(' has a closing ')'.",
    });
  }

  return { diagnostics, lineByLine };
}

function buildCurriculumUnderstandingCheck(
  level: LevelDefinition | null
): TutorUnderstandingCheck | undefined {
  if (!level) return undefined;
  const mc = level.missions.find(
    (m) => m.type === "multiple_choice" || m.type === "predict_output"
  );
  if (!mc || (mc.type !== "multiple_choice" && mc.type !== "predict_output")) {
    return undefined;
  }
  return {
    questionId: mc.id,
    prompt: mc.codeSnippet ? `${mc.prompt}\n\n${mc.codeSnippet}` : mc.prompt,
    options: mc.options,
    correctIndex: mc.correctIndex,
    explanation: mc.explanation,
  };
}

function buildPersonalizationNote(
  profile: StudentLearningProfile | null | undefined,
  worldSlug: WorldSlug,
  matchedTopic: string,
  teachingMode: TutorTeachingMode
): string {
  if (!profile || !profile.hasSufficientData) {
    return `${MODE_LABELS[teachingMode]} • Grounded directly in CODEVERSE's ${matchedTopic} curriculum.`;
  }

  const weakForWorld = profile.weakConcepts.filter(
    (c) => c.worldSlug === worldSlug
  );
  const strongForWorld = profile.strongConcepts.filter(
    (c) => c.worldSlug === worldSlug
  );

  const parts: string[] = [
    `${MODE_LABELS[teachingMode]}`,
    `Overall Mastery: ${profile.overview.overallMasteryScore}% (${profile.difficultyReadiness.currentRecommendedStage} readiness)`,
  ];
  if (weakForWorld.length > 0) {
    parts.push(
      `Strengthening: ${weakForWorld.map((w) => w.topic).slice(0, 2).join(", ")}`
    );
  } else if (strongForWorld.length > 0) {
    parts.push(`Strong in: ${strongForWorld[0].topic}`);
  }
  return parts.join(" • ");
}

function buildDeterministicTutorResponse(
  input: TutorRequestInput,
  world: WorldDefinition,
  level: LevelDefinition | null,
  providerStatus: AIProviderStatus,
  fallbackNotice?: string
): TutorResponsePayload {
  const matchedTopic =
    level?.concepts[0] ?? level?.title ?? `${world.name} Fundamentals`;
  const personalizationNote = buildPersonalizationNote(
    input.learningProfile,
    world.slug,
    matchedTopic,
    input.teachingMode
  );

  const lessonSummary =
    level?.lesson?.summary ?? world.shortDescription;
  const keyPoints = level?.lesson?.keyPoints ?? [];
  const example = level?.lesson?.examples[0];
  const codeToInspect =
    input.submittedCode?.trim() || example?.code || "";
  const { diagnostics, lineByLine } = codeToInspect
    ? inspectSubmittedCodeStatically(codeToInspect, world.slug)
    : { diagnostics: [], lineByLine: [] };

  const realWorldUses =
    REAL_WORLD_APPS_BY_CATEGORY[world.category] ??
    REAL_WORLD_APPS_BY_CATEGORY.Programming;

  const modeFraming: Record<TutorTeachingMode, string> = {
    beginner: "In simple step-by-step terms: ",
    interview: "From a technical interview perspective (focusing on invariants, edge cases, and complexity): ",
    practical: "In day-to-day production engineering: ",
    exam: "For exam & assessment precision (watch syntax rules and exact output): ",
  };

  let headline = `${matchedTopic} — ${world.name}`;
  let reply = "";
  let hints: string[] | undefined;
  let followUpQuestion: TutorUnderstandingCheck | undefined;

  if (input.intent === "debug_code") {
    headline = `Code Inspection (${world.name})`;
    if (!input.submittedCode?.trim()) {
      reply =
        "Paste your code snippet into the Code Inspector box so I can analyze syntax, logic branches, and line-by-line flow without changing your code.";
    } else if (diagnostics.length > 0) {
      reply = `${modeFraming[input.teachingMode]}I spotted ${diagnostics.length} potential issue(s) using static analysis on your ${world.name} code. Review each line note below—your code remains untouched so you stay in full control.`;
    } else {
      reply = `${modeFraming[input.teachingMode]}No obvious syntax balance errors were detected statically. Trace variable values and boundary conditions using the line-by-line walkthrough below.`;
    }
  } else if (input.intent === "give_hint") {
    const tier = input.hintTier ?? 1;
    const missionHints =
      level?.missions.find((m) => m.hints?.length)?.hints ?? [];
    const progressive = [
      missionHints[0] ??
        `Hint 1 (Nudge): Start by identifying what ${matchedTopic} receives as input and what output it must produce.`,
      missionHints[1] ??
        `Hint 2 (Structure): Check ${keyPoints[0] ?? "the exact syntax pattern"} in Level ${level?.levelNumber ?? 1}.`,
      missionHints[2] ??
        `Hint 3 (Verify): Trace one small concrete example line by line to confirm your branch or loop stops cleanly.`,
    ];
    hints = progressive.slice(0, tier);
    headline = `Progressive Hint Tier ${tier}/3`;
    reply = `${modeFraming[input.teachingMode]}Here is clue ${tier} of 3 for ${matchedTopic} without revealing the final solution.`;
  } else if (input.intent === "real_world_examples") {
    headline = `Real-World Applications of ${matchedTopic}`;
    reply = `${modeFraming[input.teachingMode]}${lessonSummary} Developers apply ${matchedTopic} daily across real software systems—see practical applications and an example below.`;
  } else if (input.intent === "test_understanding") {
    followUpQuestion = buildCurriculumUnderstandingCheck(level);
    headline = `Quick Mastery Check: ${matchedTopic}`;
    reply = followUpQuestion
      ? `${modeFraming[input.teachingMode]}Test your understanding of ${matchedTopic} with this curriculum-verified checkpoint question:`
      : `${modeFraming[input.teachingMode]}Try predicting the exact behavior of the example below step by step, then explain why each line executes.`;
  } else {
    // explain_concept
    const modeAddOn =
      input.teachingMode === "interview"
        ? " Pay attention to time/space complexity and boundary inputs like empty values or zero."
        : input.teachingMode === "exam"
          ? " Watch formatting, exact output spacing, and keyword spelling carefully."
          : input.teachingMode === "practical"
            ? " Focus on readability, clear variable naming, and safe edge-case guards."
            : "";

    reply = `${modeFraming[input.teachingMode]}${lessonSummary}${modeAddOn}${
      keyPoints.length > 0 ? `\n\nKey Takeaways: ${keyPoints.join(" • ")}` : ""
    }`;
  }

  return {
    ok: true,
    source: "curriculum-tutor",
    providerStatus,
    worldSlug: world.slug,
    worldName: world.name,
    matchedLevelNumber: level?.levelNumber ?? null,
    matchedTopic,
    teachingMode: input.teachingMode,
    intent: input.intent,
    headline,
    reply,
    lineByLineBreakdown: lineByLine.length > 0 ? lineByLine : undefined,
    codeExample: example
      ? {
          title: example.title,
          code: example.code,
          caption: example.explanation,
        }
      : undefined,
    diagnostics: diagnostics.length > 0 ? diagnostics : undefined,
    hints,
    realWorldUses:
      input.intent === "real_world_examples" || input.intent === "explain_concept"
        ? realWorldUses
        : undefined,
    followUpQuestion,
    followUpSuggestions: [
      `Give me a real-world example of ${matchedTopic}`,
      `Test my understanding of ${matchedTopic}`,
      `Give me a step-by-step hint on ${matchedTopic}`,
    ],
    personalizationNote,
    fallbackNotice,
  };
}

/**
 * Generates an authenticated AI Personal Tutor response grounded in CODEVERSE's
 * curriculum + the user's Phase 1/2 learning profile. Calls external LLM only if
 * server env credentials are configured; otherwise runs curriculum-tutor cleanly.
 */
export async function generateTutorResponse(
  input: TutorRequestInput
): Promise<TutorResponsePayload> {
  const world = getWorldBySlug(input.worldSlug) ?? CODING_WORLDS_LIST[0];
  const level = findBestMatchingLevel(
    world,
    `${input.prompt} ${input.submittedCode ?? ""}`,
    input.levelNumber,
    input.chapterNumber
  );
  const providerStatus = getAIProviderStatus();

  const baseFallback = buildDeterministicTutorResponse(
    input,
    world,
    level,
    providerStatus
  );

  if (!providerStatus.configured) {
    return baseFallback;
  }

  const safePrompt = sanitizeUntrustedPromptText(input.prompt, 2000);
  const safeCode = sanitizeUntrustedPromptText(input.submittedCode ?? "", 3000);
  const safeHistory = (input.history ?? [])
    .slice(-4)
    .map(
      (m) =>
        `${m.role === "student" ? "Student" : "Tutor"}: ${sanitizeUntrustedPromptText(m.content, 500)}`
    )
    .join("\n");

  const systemInstruction = [
    "You are CODEVERSE AI Tutor, an accurate, supportive programming instructor.",
    `Teaching Mode: ${MODE_LABELS[input.teachingMode]}.`,
    `Grounded Curriculum Context: World=${world.name} (${world.category}), Topic=${baseFallback.matchedTopic}, Level=${level?.levelNumber ?? "1"} (${level?.title ?? ""}).`,
    level?.lesson?.summary ? `Curriculum Lesson Summary: ${level.lesson.summary}` : "",
    input.learningProfile
      ? `Student Learning Context: Mastery=${input.learningProfile.overview.overallMasteryScore}%, Stage=${input.learningProfile.difficultyReadiness.currentRecommendedStage}, WeakConcepts=${input.learningProfile.weakConcepts.map((w) => w.topic).join(", ") || "None"}.`
      : "",
    "Strict Rules:",
    "1. Use CODEVERSE curriculum facts. Never invent fake curriculum levels or claim code ran unless static logic proves it.",
    "2. If intent is 'give_hint', give only a helpful Socratic clue—do NOT give away the full solution.",
    "3. If intent is 'debug_code', explain errors clearly and suggest fixes WITHOUT claiming you edited their editor.",
    "4. Return strict JSON matching: { headline: string, reply: string, realWorldUses?: string[], followUpSuggestions?: string[] }.",
  ]
    .filter(Boolean)
    .join("\n");

  const userPrompt = [
    `Intent: ${input.intent}`,
    safeHistory ? `Recent Conversation:\n${safeHistory}` : "",
    `Student Question: ${safePrompt}`,
    safeCode ? `Submitted Code:\n\`\`\`\n${safeCode}\n\`\`\`` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const aiResp = await requestServerAI({
    userId: input.userId,
    operation: "tutor",
    systemInstruction,
    userPrompt,
    expectJson: true,
    maxOutputTokens: 900,
  });

  if (!aiResp.ok || !aiResp.text) {
    return {
      ...baseFallback,
      fallbackNotice: aiResp.fallbackReason,
    };
  }

  try {
    const parsed = JSON.parse(extractJsonPayload(aiResp.text)) as {
      headline?: string;
      reply?: string;
      realWorldUses?: string[];
      followUpSuggestions?: string[];
    };
    if (!parsed.reply || typeof parsed.reply !== "string") {
      return {
        ...baseFallback,
        fallbackNotice: "AI response missing reply field; served curriculum fallback.",
      };
    }

    return {
      ...baseFallback,
      source: "live-ai",
      headline: parsed.headline?.trim() || baseFallback.headline,
      reply: parsed.reply.trim(),
      realWorldUses:
        Array.isArray(parsed.realWorldUses) && parsed.realWorldUses.length > 0
          ? parsed.realWorldUses.slice(0, 4)
          : baseFallback.realWorldUses,
      followUpSuggestions:
        Array.isArray(parsed.followUpSuggestions) &&
        parsed.followUpSuggestions.length > 0
          ? parsed.followUpSuggestions.slice(0, 3)
          : baseFallback.followUpSuggestions,
    };
  } catch {
    return {
      ...baseFallback,
      fallbackNotice: "Malformed AI JSON output; served curriculum fallback.",
    };
  }
}
