import {
  extractJsonPayload,
  getAIProviderStatus,
  requestServerAI,
  sanitizeUntrustedPromptText,
  type AIProviderStatus,
} from "@/lib/ai/ai-provider";
import { inspectSubmittedCodeStatically } from "@/lib/ai/tutor";
import type { WorldSlug } from "@/types/worlds";

export type CodeMentorAction =
  | "explain_code"
  | "find_bugs"
  | "fix_suggestions"
  | "optimize_code"
  | "time_complexity"
  | "space_complexity"
  | "give_hint"
  | "alternative_solutions"
  | "improve_readability"
  | "explain_error";

export interface CodeLineIssue {
  lineNumber?: number;
  issue: string;
  whyUseful: string;
  suggestion: string;
}

export interface CodeMentorReview {
  ok: boolean;
  action: CodeMentorAction;
  languageLabel: string;
  source: "live-ai" | "static-mentor";
  providerStatus: AIProviderStatus;
  executionNotice: string;
  headline: string;
  summary: string;
  lineIssues: CodeLineIssue[];
  timeComplexityEstimate: string;
  spaceComplexityEstimate: string;
  hintBeforeSolution: string;
  improvements: { title: string; whyUseful: string }[];
  alternativeApproach?: string;
  fallbackNotice?: string;
}

function mapLanguageToSlug(languageLabel: string): WorldSlug {
  const lower = languageLabel.toLowerCase();
  if (lower.includes("python")) return "python";
  if (lower.includes("c++") || lower.includes("cpp")) return "cpp";
  if (lower === "c" || lower.includes("c ")) return "c";
  if (lower.includes("java") && !lower.includes("javascript")) return "java";
  if (lower.includes("typescript")) return "typescript";
  if (lower.includes("react")) return "react";
  if (lower.includes("javascript") || lower.includes("js")) return "javascript";
  if (lower.includes("sql")) return "sql";
  if (lower.includes("html")) return "html";
  if (lower.includes("css")) return "css";
  return "python";
}

function estimateComplexityFromCode(code: string): {
  time: string;
  space: string;
} {
  const lines = code.split(/\r?\n/);
  const loopLines = lines.filter((l) =>
    /^\s*(for\s|while\s|for\s*\(|while\s*\()/.test(l)
  );
  const hasRecursion =
    /def\s+([a-zA-Z0-9_]+)[\s\S]*\1\s*\(/.test(code) ||
    /function\s+([a-zA-Z0-9_]+)[\s\S]*\1\s*\(/.test(code);
  const allocatesCollection =
    /(\[\s*\]|new Array|malloc|calloc|vector<|HashMap|new Map|set\(|dict\(|\{\s*\})/.test(
      code
    );
  const hasSort = /\b(\.sort\(|sorted\(|qsort\()/.test(code);

  let time = "O(1) constant time — single-pass statements without input-scaled loops.";
  if (loopLines.length >= 2) {
    // Check if any loop sits inside an indented block
    const nestedLoop = lines.some((l) =>
      /^\s{2,}(for\s|while\s|for\s*\(|while\s*\()/.test(l)
    );
    time = nestedLoop
      ? "Estimated O(n²) — nested loops multiply inner iterations per outer step."
      : "Estimated O(n) — sequential loops over the input scale linearly.";
  } else if (hasSort) {
    time = "Estimated O(n log n) — dominated by sorting.";
  } else if (loopLines.length === 1 || hasRecursion) {
    time = hasRecursion
      ? "Estimated O(n) to O(2ⁿ) — depends on recursive branching factor and depth."
      : "Estimated O(n) — single loop iterates once per element.";
  }

  let space = "O(1) auxiliary space — uses only fixed scalar variables.";
  if (hasRecursion && allocatesCollection) {
    space =
      "Estimated O(n) — recursion call stack frames plus dynamic collection storage.";
  } else if (hasRecursion) {
    space =
      "Estimated O(n) — recursive call frames remain on the call stack until base case.";
  } else if (allocatesCollection) {
    space =
      "Estimated O(n) — allocates list/array/map storage proportional to input size.";
  }

  return { time, space };
}

function buildStaticMentorReview(params: {
  code: string;
  languageLabel: string;
  action: CodeMentorAction;
  errorText?: string;
  providerStatus: AIProviderStatus;
  fallbackNotice?: string;
}): CodeMentorReview {
  const { code, languageLabel, action, errorText, providerStatus, fallbackNotice } =
    params;
  const worldSlug = mapLanguageToSlug(languageLabel);
  const { diagnostics, lineByLine } = inspectSubmittedCodeStatically(
    code,
    worldSlug
  );
  const complexity = estimateComplexityFromCode(code);

  const lineIssues: CodeLineIssue[] = diagnostics.map((d) => ({
    lineNumber: d.lineNumber,
    issue: d.issue,
    whyUseful: d.whyItOccurs,
    suggestion: d.suggestedFix,
  }));

  // Readability / style checks
  const improvements: { title: string; whyUseful: string }[] = [];
  const rawLines = code.split(/\r?\n/);
  if (rawLines.some((l) => l.length > 90)) {
    improvements.push({
      title: "Wrap long lines under 90 characters",
      whyUseful:
        "Shorter statements keep conditions and logic readable on any screen without horizontal scrolling.",
    });
  }
  if (!code.includes("if") && rawLines.length >= 4) {
    improvements.push({
      title: "Add explicit boundary / empty-input guards",
      whyUseful:
        "Checking empty lists, null values, or zero prevents unexpected crashes on edge cases.",
    });
  }
  if (/\bpass\b|TODO|console\.log\("debug/i.test(code)) {
    improvements.push({
      title: "Remove placeholder/debug statements before final submission",
      whyUseful:
        "Leftover placeholders or temporary print logs can skew expected output.",
    });
  }
  if (improvements.length === 0) {
    improvements.push({
      title: "Use descriptive variable names",
      whyUseful:
        "Clear naming communicates domain intent cleanly without needing excessive comments.",
    });
  }

  let headline = `AI Coding Mentor • ${languageLabel}`;
  let summary = "";

  switch (action) {
    case "explain_code":
      headline = `Line-by-Line Explanation (${languageLabel})`;
      summary =
        lineByLine.length > 0
          ? lineByLine
              .slice(0, 6)
              .map((l) => `L${l.lineNumber}: ${l.explanation}`)
              .join(" • ")
          : "Write a few lines in the editor to generate a line-by-line walkthrough.";
      break;
    case "find_bugs":
      headline = `Static Bug Scan (${languageLabel})`;
      summary =
        lineIssues.length > 0
          ? `Found ${lineIssues.length} potential syntax/logic issue(s) statically. Review each highlighted line below before editing.`
          : "No obvious syntax or delimiter bugs found statically. Next, trace edge inputs like empty collections or boundary values.";
      break;
    case "fix_suggestions":
      headline = `Targeted Fix Guidance (${languageLabel})`;
      summary =
        lineIssues.length > 0
          ? `Address line ${lineIssues[0].lineNumber ?? 1} first: ${lineIssues[0].suggestion}`
          : "Your syntax structure looks clean—focus on matching every test case requirement and return format.";
      break;
    case "optimize_code":
      headline = `Performance & Structure Optimization`;
      summary = `${complexity.time} Look for ways to avoid redundant inner scans or repeated allocations when scaling inputs.`;
      break;
    case "time_complexity":
      headline = `Time Complexity Analysis`;
      summary = complexity.time;
      break;
    case "space_complexity":
      headline = `Space Complexity Analysis`;
      summary = complexity.space;
      break;
    case "give_hint":
      headline = `Guided Hint (No Auto-Overwrite)`;
      summary =
        lineIssues.length > 0
          ? `Focus around line ${lineIssues[0].lineNumber ?? 1}: think about "${lineIssues[0].issue}" before changing the rest of your code.`
          : "Check what your function returns on the simplest boundary input (0 or empty input) first.";
      break;
    case "alternative_solutions":
      headline = `Alternative Approaches (${languageLabel})`;
      summary =
        "Compare iterative accumulation (predictable O(1) space) vs helper collections/built-ins (concise syntax, O(n) memory) depending on readability and constraints.";
      break;
    case "improve_readability":
      headline = `Readability & Clean Code Review`;
      summary = improvements.map((i) => i.title).join(" • ");
      break;
    case "explain_error":
      headline = `Error Message Breakdown`;
      summary = errorText?.trim()
        ? `Analyzing error "${errorText.trim()}": look for type mismatches, missing punctuation/delimiters, or off-by-one boundaries near the referenced line.`
        : lineIssues.length > 0
          ? `${lineIssues[0].issue}: ${lineIssues[0].whyUseful}`
          : "Paste your compiler or runtime error message in the prompt box below to receive a clear breakdown.";
      break;
  }

  return {
    ok: true,
    action,
    languageLabel,
    source: "static-mentor",
    providerStatus,
    executionNotice:
      "Advisory static code analysis only — your CodeEditor stays under your full control and live arbitrary code execution requires an external isolated sandbox.",
    headline,
    summary,
    lineIssues,
    timeComplexityEstimate: complexity.time,
    spaceComplexityEstimate: complexity.space,
    hintBeforeSolution:
      lineIssues.length > 0
        ? `Start by inspecting line ${lineIssues[0].lineNumber ?? 1} (${lineIssues[0].issue}) before applying bigger edits.`
        : "Trace line by line with a small sample input to confirm every branch returns the expected type.",
    improvements,
    alternativeApproach:
      action === "alternative_solutions"
        ? "Consider separating input validation (guard clause at the top) from your main processing loop for cleaner control flow."
        : undefined,
    fallbackNotice,
  };
}

export async function analyzeCodeForMentor(params: {
  userId: string;
  code: string;
  languageLabel: string;
  action: CodeMentorAction;
  errorText?: string;
}): Promise<CodeMentorReview> {
  const providerStatus = getAIProviderStatus();
  const safeCode = sanitizeUntrustedPromptText(params.code, 4500);
  const safeError = sanitizeUntrustedPromptText(params.errorText ?? "", 600);

  const staticReview = buildStaticMentorReview({
    code: safeCode,
    languageLabel: params.languageLabel,
    action: params.action,
    errorText: safeError,
    providerStatus,
  });

  if (!providerStatus.configured || !safeCode.trim()) {
    return staticReview;
  }

  const systemInstruction = [
    "You are CODEVERSE AI Coding Mentor integrated alongside a student's CodeEditor.",
    `Programming Language: ${params.languageLabel}. Requested Action: ${params.action}.`,
    "Strict Rules:",
    "1. Never overwrite or claim to modify the student's code automatically.",
    "2. Never claim live code execution or fake test pass results.",
    "3. Explain WHY suggestions improve correctness, complexity, or readability in beginner-friendly terms.",
    "4. Provide a hint before revealing full solutions when action is give_hint or fix_suggestions.",
    "5. Return strict JSON: { headline: string, summary: string, hintBeforeSolution: string, timeComplexityEstimate: string, spaceComplexityEstimate: string, lineIssues?: [{ lineNumber?: number, issue: string, whyUseful: string, suggestion: string }], improvements?: [{ title: string, whyUseful: string }], alternativeApproach?: string }.",
  ].join("\n");

  const userPrompt = [
    `Code:\n\`\`\`${params.languageLabel}\n${safeCode}\n\`\`\``,
    safeError ? `Error Context:\n${safeError}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const aiResp = await requestServerAI({
    userId: params.userId,
    operation: "code_review",
    systemInstruction,
    userPrompt,
    expectJson: true,
    maxOutputTokens: 900,
  });

  if (!aiResp.ok || !aiResp.text) {
    return {
      ...staticReview,
      fallbackNotice: aiResp.fallbackReason,
    };
  }

  try {
    const parsed = JSON.parse(extractJsonPayload(aiResp.text)) as Partial<CodeMentorReview>;
    if (!parsed.summary) {
      return {
        ...staticReview,
        fallbackNotice: "AI review missing summary; served static code mentor.",
      };
    }

    return {
      ...staticReview,
      source: "live-ai",
      headline: parsed.headline?.trim() || staticReview.headline,
      summary: parsed.summary.trim(),
      hintBeforeSolution:
        parsed.hintBeforeSolution?.trim() || staticReview.hintBeforeSolution,
      timeComplexityEstimate:
        parsed.timeComplexityEstimate?.trim() || staticReview.timeComplexityEstimate,
      spaceComplexityEstimate:
        parsed.spaceComplexityEstimate?.trim() ||
        staticReview.spaceComplexityEstimate,
      lineIssues:
        Array.isArray(parsed.lineIssues) && parsed.lineIssues.length > 0
          ? parsed.lineIssues.slice(0, 6)
          : staticReview.lineIssues,
      improvements:
        Array.isArray(parsed.improvements) && parsed.improvements.length > 0
          ? parsed.improvements.slice(0, 4)
          : staticReview.improvements,
      alternativeApproach:
        parsed.alternativeApproach?.trim() || staticReview.alternativeApproach,
    };
  } catch {
    return {
      ...staticReview,
      fallbackNotice: "Malformed AI review JSON; served static code mentor.",
    };
  }
}
