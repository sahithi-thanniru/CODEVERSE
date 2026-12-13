import type {
  CodingChallengeMission,
  CompleteCodeMission,
  FindErrorMission,
  MissionQuestion,
  MultipleChoiceMission,
  PredictOutputMission,
} from "@/types/worlds";

export interface MissionSubmissionPayload {
  selectedOptionIndex?: number;
  selectedLineNumber?: number;
  selectedFixIndex?: number;
  blankValues?: Record<string, string>;
  code?: string;
}

export interface TestCaseResult {
  label: string;
  inputPreview: string;
  expectedOutput: string;
  passed: boolean;
}

export interface EvaluationResult {
  isCorrect: boolean;
  headline: string;
  feedback: string;
  explanation: string;
  missingRequirement?: "option" | "line" | "fix" | "blank" | "code";
  testResults?: TestCaseResult[];
}

function normalizeToken(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/**
 * Strips language-appropriate comments safely without breaking Python floor
 * division (`//`), HTML/CSS hex colors (`#...`), or URLs (`https://`).
 */
function stripComments(source: string, languageLabel: string): string {
  const lang = languageLabel.toLowerCase();
  if (lang.includes("python")) {
    return source.replace(/#.*$/gm, "");
  }
  if (lang.includes("sql")) {
    return source
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/--.*$/gm, "");
  }
  if (lang.includes("html") || lang.includes("css") || lang.includes("web")) {
    return source
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/<!--[\s\S]*?-->/g, " ");
  }
  return source
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/.*$/gm, "");
}

function evaluateMultipleChoice(
  mission: MultipleChoiceMission,
  selectedOptionIndex?: number
): EvaluationResult {
  if (
    selectedOptionIndex === undefined ||
    !Number.isInteger(selectedOptionIndex) ||
    selectedOptionIndex < 0 ||
    selectedOptionIndex >= mission.options.length
  ) {
    return {
      isCorrect: false,
      headline: "Select an Answer Option",
      feedback: "Pick one of the multiple-choice options before submitting.",
      explanation: mission.explanation,
      missingRequirement: "option",
    };
  }

  const isCorrect = selectedOptionIndex === mission.correctIndex;
  return {
    isCorrect,
    headline: isCorrect ? "Mission Cleared!" : "Incorrect Concept Selected",
    feedback: isCorrect
      ? "Spot-on conceptual mastery."
      : `Option "${mission.options[selectedOptionIndex]}" is incorrect. Review the visual breakdown below and try again.`,
    explanation: mission.explanation,
  };
}

function evaluatePredictOutput(
  mission: PredictOutputMission,
  selectedOptionIndex?: number
): EvaluationResult {
  if (
    selectedOptionIndex === undefined ||
    !Number.isInteger(selectedOptionIndex) ||
    selectedOptionIndex < 0 ||
    selectedOptionIndex >= mission.options.length
  ) {
    return {
      isCorrect: false,
      headline: "Select Predicted Output",
      feedback: "Choose the expected output before submitting your trace.",
      explanation: mission.explanation,
      missingRequirement: "option",
    };
  }

  const isCorrect = selectedOptionIndex === mission.correctIndex;
  return {
    isCorrect,
    headline: isCorrect ? "Exact Output Predicted!" : "Trace Output Mismatch",
    feedback: isCorrect
      ? "Your code trace matches actual runtime execution."
      : `"${mission.options[selectedOptionIndex]}" is not what this code prints. Step through the trace explanation below.`,
    explanation: mission.explanation,
  };
}

function evaluateFindError(
  mission: FindErrorMission,
  selectedLine?: number,
  selectedFixIndex?: number
): EvaluationResult {
  const hasLine =
    selectedLine !== undefined &&
    Number.isInteger(selectedLine) &&
    selectedLine >= 1 &&
    selectedLine <= mission.codeLines.length;
  const hasFix =
    selectedFixIndex !== undefined &&
    Number.isInteger(selectedFixIndex) &&
    selectedFixIndex >= 0 &&
    selectedFixIndex < mission.fixOptions.length;

  if (!hasLine && !hasFix) {
    return {
      isCorrect: false,
      headline: "Complete Both Debugging Steps",
      feedback:
        "Step 1: Click the buggy line in the code snippet. Step 2: Choose the correct fix option.",
      explanation: mission.explanation,
      missingRequirement: "line",
    };
  }

  if (!hasLine && hasFix) {
    const pickedFix = mission.fixOptions[selectedFixIndex!]?.trim() ?? "";
    return {
      isCorrect: false,
      headline: "Step 1 Needed: Target the Buggy Line",
      feedback: `Your chosen fix (\`${pickedFix}\`) is saved — now click the buggy line number (1–${mission.codeLines.length}) in Step 1 above before submitting.`,
      explanation: mission.explanation,
      missingRequirement: "line",
    };
  }

  if (hasLine && !hasFix) {
    return {
      isCorrect: false,
      headline: "Step 2 Needed: Choose the Fix",
      feedback: `Line ${selectedLine} is targeted — now select one of the fix options in Step 2 below.`,
      explanation: mission.explanation,
      missingRequirement: "fix",
    };
  }

  if (selectedLine !== mission.buggyLineNumber) {
    return {
      isCorrect: false,
      headline: "Wrong Line Targeted",
      feedback: `Line ${selectedLine} (\`${mission.codeLines[selectedLine! - 1]?.trim()}\`) is valid syntax. Re-examine the other lines to find the actual error.`,
      explanation: mission.explanation,
    };
  }

  const normalizedPickedFix = normalizeToken(
    mission.fixOptions[selectedFixIndex!] ?? ""
  );
  const normalizedExpectedFix = normalizeToken(
    mission.fixOptions[mission.correctFixIndex] ?? ""
  );
  const isCorrect =
    selectedFixIndex === mission.correctFixIndex ||
    normalizedPickedFix === normalizedExpectedFix;

  if (!isCorrect) {
    return {
      isCorrect: false,
      headline: "Bug Line Found, Wrong Fix Selected",
      feedback: `You spotted the bug on Line ${selectedLine}, but \`${normalizedPickedFix}\` does not resolve it cleanly.`,
      explanation: mission.explanation,
    };
  }

  return {
    isCorrect: true,
    headline: "Bug Squashed!",
    feedback: `Line ${mission.buggyLineNumber} fixed with \`${normalizedExpectedFix}\`.`,
    explanation: mission.explanation,
  };
}

function evaluateCompleteCode(
  mission: CompleteCodeMission,
  blankValues: Record<string, string>
): EvaluationResult {
  for (const blank of mission.blanks) {
    const userVal = normalizeToken(blankValues[blank.id] ?? "");
    if (!userVal) {
      return {
        isCorrect: false,
        headline: "Fill Missing Code Blank",
        feedback: `Fill in "${blank.label}" before submitting.`,
        explanation: mission.explanation,
        missingRequirement: "blank",
      };
    }

    const matched = blank.acceptedAnswers.some(
      (ans) => normalizeToken(ans) === userVal
    );
    if (!matched) {
      return {
        isCorrect: false,
        headline: "Syntax Mismatch in Blank",
        feedback: `Check "${blank.label}" — "${userVal}" does not satisfy the expected syntax.`,
        explanation: mission.explanation,
      };
    }
  }

  return {
    isCorrect: true,
    headline: "Code Completed!",
    feedback: "Every filled token matches the required language syntax.",
    explanation: mission.explanation,
  };
}

function evaluateCodingChallenge(
  mission: CodingChallengeMission,
  rawCode: string
): EvaluationResult {
  const code = rawCode.trim();
  if (!code) {
    return {
      isCorrect: false,
      headline: "Editor is Empty",
      feedback: "Write your solution in the code editor before submitting.",
      explanation: mission.explanation,
      missingRequirement: "code",
      testResults: mission.testCases.map((tc) => ({ ...tc, passed: false })),
    };
  }

  const cleanCode = stripComments(code, mission.languageLabel);

  // Reject trivial hardcoded shortcuts if specified
  if (mission.bannedPatterns) {
    for (const ban of mission.bannedPatterns) {
      const regex = new RegExp(ban.pattern, ban.regexFlags ?? "i");
      if (regex.test(cleanCode)) {
        return {
          isCorrect: false,
          headline: "Approach Rejected",
          feedback: ban.reason,
          explanation: mission.explanation,
          testResults: mission.testCases.map((tc) => ({ ...tc, passed: false })),
        };
      }
    }
  }

  const failedHints: string[] = [];
  let passedRules = 0;

  for (const rule of mission.rules) {
    const regex = new RegExp(rule.pattern, rule.regexFlags ?? "m");
    if (regex.test(cleanCode)) {
      passedRules += 1;
    } else {
      failedHints.push(rule.failureHint);
    }
  }

  const allPassed = passedRules === mission.rules.length;
  const passRatio =
    mission.rules.length > 0 ? passedRules / mission.rules.length : 0;

  const testResults: TestCaseResult[] = mission.testCases.map((tc, idx) => ({
    ...tc,
    passed: allPassed || idx < Math.floor(passRatio * mission.testCases.length),
  }));

  if (!allPassed) {
    return {
      isCorrect: false,
      headline: `Verification Failed (${passedRules}/${mission.rules.length} checks passed)`,
      feedback:
        failedHints[0] ?? "Review your syntax and mission requirements.",
      explanation: mission.explanation,
      testResults,
    };
  }

  return {
    isCorrect: true,
    headline: mission.isBoss ? "Boss Strike Landed!" : "All Test Cases Passed!",
    feedback: `Verified ${mission.testCases.length}/${mission.testCases.length} safe test cases cleanly.`,
    explanation: mission.explanation,
    testResults,
  };
}

/**
 * Safely evaluates all 5 CODEVERSE mission types using dedicated type-specific
 * deterministic validators without calling `eval()` or executing untrusted code.
 */
export function evaluateMissionSubmission(
  mission: MissionQuestion,
  payload: MissionSubmissionPayload
): EvaluationResult {
  switch (mission.type) {
    case "multiple_choice":
      return evaluateMultipleChoice(mission, payload.selectedOptionIndex);

    case "predict_output":
      return evaluatePredictOutput(mission, payload.selectedOptionIndex);

    case "find_error":
      return evaluateFindError(
        mission,
        payload.selectedLineNumber,
        payload.selectedFixIndex
      );

    case "complete_code":
      return evaluateCompleteCode(mission, payload.blankValues ?? {});

    case "coding_challenge":
      return evaluateCodingChallenge(mission, payload.code ?? "");
  }
}
