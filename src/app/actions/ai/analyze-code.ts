"use server";

import {
  analyzeCodeForMentor,
  type CodeMentorAction,
  type CodeMentorReview,
} from "@/lib/ai/code-review";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";

const VALID_ACTIONS: Set<CodeMentorAction> = new Set([
  "explain_code",
  "find_bugs",
  "fix_suggestions",
  "optimize_code",
  "time_complexity",
  "space_complexity",
  "give_hint",
  "alternative_solutions",
  "improve_readability",
  "explain_error",
]);

/**
 * Authenticated server action powering AI Coding Mentor inside CodeEditor.
 * Strictly advisory: never edits code or submits mission answers.
 */
export async function analyzeCodeMentorAction(input: {
  code: string;
  languageLabel: string;
  action: CodeMentorAction;
  errorText?: string;
}): Promise<CodeMentorReview & { error?: string }> {
  const intel = await getAuthenticatedLearningIntelligence();
  if (!intel.isAuthenticated || !intel.userId) {
    return {
      ok: false,
      action: "explain_code",
      languageLabel: input.languageLabel || "Code",
      source: "static-mentor",
      providerStatus: {
        configured: false,
        providerName: null,
        modelName: null,
        mode: "deterministic-fallback",
        configurationHint: "Sign in to access AI Coding Mentor.",
      },
      executionNotice: "Authentication required.",
      headline: "Sign In Required",
      summary: "Sign in to analyze your code with CODEVERSE AI Coding Mentor.",
      lineIssues: [],
      timeComplexityEstimate: "",
      spaceComplexityEstimate: "",
      hintBeforeSolution: "",
      improvements: [],
      error: "Please sign in to use AI Coding Mentor.",
    };
  }

  const safeAction: CodeMentorAction = VALID_ACTIONS.has(input.action)
    ? input.action
    : "explain_code";

  if (!input.code?.trim()) {
    return {
      ok: false,
      action: safeAction,
      languageLabel: input.languageLabel || "Code",
      source: "static-mentor",
      providerStatus: {
        configured: false,
        providerName: null,
        modelName: null,
        mode: "deterministic-fallback",
        configurationHint: "Code is required.",
      },
      executionNotice: "Advisory analysis requires code in the editor.",
      headline: "Editor Is Empty",
      summary: "Write or paste some code inside the editor first before invoking AI Coding Mentor.",
      lineIssues: [],
      timeComplexityEstimate: "",
      spaceComplexityEstimate: "",
      hintBeforeSolution: "",
      improvements: [],
      error: "Please write code in the editor first.",
    };
  }

  return analyzeCodeForMentor({
    userId: intel.userId,
    code: input.code,
    languageLabel: input.languageLabel || "Python",
    action: safeAction,
    errorText: input.errorText,
  });
}
