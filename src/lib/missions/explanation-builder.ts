import type {
  ConceptDiagramKind,
  ExecutionTraceStep,
  MissionQuestion,
  RichExplanation,
} from "@/types/worlds";

export function detectDiagramKind(mission: MissionQuestion): ConceptDiagramKind {
  const hay = `${mission.languageLabel} ${mission.topicTag ?? ""} ${mission.title} ${mission.prompt}`.toLowerCase();

  if (
    hay.includes("pointer") ||
    hay.includes("dereference") ||
    hay.includes("malloc") ||
    hay.includes("null dereference") ||
    hay.includes("std::move") ||
    hay.includes("reference") ||
    hay.includes("->")
  ) {
    return "pointers";
  }
  if (hay.includes("linked list") || hay.includes("curr.next")) {
    return "linked_list";
  }
  if (hay.includes("stack") || hay.includes("queue") || hay.includes("fifo") || hay.includes("lifo")) {
    return "stack_queue";
  }
  if (hay.includes("tree") || hay.includes("bst") || hay.includes("graph") || hay.includes("bfs") || hay.includes("dfs")) {
    return "tree_graph";
  }
  if (
    hay.includes("sql") ||
    hay.includes("select") ||
    hay.includes("join") ||
    hay.includes("group by") ||
    hay.includes("table") ||
    hay.includes("pandas") ||
    hay.includes("mongodb")
  ) {
    return "sql_table";
  }
  if (
    hay.includes("class") ||
    hay.includes("oop") ||
    hay.includes("encapsulat") ||
    hay.includes("inherit") ||
    hay.includes("interface") ||
    hay.includes("polymorph") ||
    hay.includes("constructor") ||
    hay.includes("__init__")
  ) {
    return "oop";
  }
  if (
    hay.includes("html") ||
    hay.includes("css") ||
    hay.includes("dom") ||
    hay.includes("flex") ||
    hay.includes("grid") ||
    hay.includes("react") ||
    hay.includes("aria") ||
    hay.includes("box-sizing")
  ) {
    return "web_dom";
  }
  if (
    hay.includes("while") ||
    hay.includes("for ") ||
    hay.includes("loop") ||
    hay.includes("range(") ||
    hay.includes("enumerate") ||
    hay.includes("iteration") ||
    hay.includes("break") ||
    hay.includes("continue")
  ) {
    return "loops";
  }
  if (
    hay.includes("if") ||
    hay.includes("elif") ||
    hay.includes("else") ||
    hay.includes("conditional") ||
    hay.includes("ternary") ||
    hay.includes("guard") ||
    hay.includes("truth") ||
    hay.includes("equality") ||
    hay.includes("===")
  ) {
    return "conditionals";
  }
  if (
    hay.includes("array") ||
    hay.includes("slice") ||
    hay.includes("list") ||
    hay.includes("vector") ||
    hay.includes("index") ||
    hay.includes("two sum") ||
    hay.includes("binary search") ||
    hay.includes("sliding window") ||
    hay.includes("numpy")
  ) {
    return "arrays";
  }
  if (
    hay.includes("function") ||
    hay.includes("def ") ||
    hay.includes("method") ||
    hay.includes("return") ||
    hay.includes("recursion") ||
    hay.includes("lambda") ||
    hay.includes("closure") ||
    hay.includes("overload")
  ) {
    return "functions";
  }
  if (
    hay.includes("operator") ||
    hay.includes("precedence") ||
    hay.includes("division") ||
    hay.includes("shift") ||
    hay.includes("bitwise") ||
    hay.includes("modulo")
  ) {
    return "operators";
  }
  if (
    hay.includes("type") ||
    hay.includes("specifier") ||
    hay.includes("boolean") ||
    hay.includes("string") ||
    hay.includes("float") ||
    hay.includes("int ") ||
    hay.includes("json")
  ) {
    return "data_types";
  }
  return "variables";
}

function buildStepsForMission(
  kind: ConceptDiagramKind,
  mission: MissionQuestion,
  correctAnswerLabel: string
): ExecutionTraceStep[] {
  const codeText =
    mission.type === "predict_output"
      ? mission.codeSnippet
      : mission.type === "multiple_choice"
        ? mission.codeSnippet ?? ""
        : mission.type === "find_error"
          ? mission.codeLines.join("\n")
          : mission.type === "complete_code"
            ? mission.codeTemplate
            : mission.solutionPreview;

  const trimmedFirstLine =
    codeText
      .split("\n")
      .map((l) => l.trim())
      .find(Boolean) ?? mission.title;

  if (mission.type === "find_error") {
    const buggy = mission.codeLines[mission.buggyLineNumber - 1]?.trim() ?? "";
    const fix = mission.fixOptions[mission.correctFixIndex]?.trim() ?? "";
    return [
      {
        stepNumber: 1,
        title: "Inspect Snippet Lines",
        description: `Scan the ${mission.languageLabel} code line by line to locate syntax or logic faults.`,
        highlightedCodeLine: trimmedFirstLine,
        stateSnapshot: { lines: `${mission.codeLines.length}`, status: "Scanning..." },
      },
      {
        stepNumber: 2,
        title: `Locate Bug on Line ${mission.buggyLineNumber}`,
        description: `Line ${mission.buggyLineNumber} (\`${buggy}\`) breaks ${mission.languageLabel} rules or runtime safety.`,
        highlightedCodeLine: buggy,
        activeBranch: "false",
        activeIndex: mission.buggyLineNumber - 1,
        stateSnapshot: { target: `Line ${mission.buggyLineNumber}`, issue: "Fault detected" },
      },
      {
        stepNumber: 3,
        title: "Apply Valid Replacement",
        description: `Updating Line ${mission.buggyLineNumber} to \`${fix}\` creates a valid, safe execution state.`,
        highlightedCodeLine: fix,
        activeBranch: "true",
        outputSoFar: fix,
        stateSnapshot: { variable: fix, state: "Compiled & Valid" },
      },
    ];
  }

  switch (kind) {
    case "variables":
      return [
        {
          stepNumber: 1,
          title: "Allocate Named Memory Box",
          description: `Reserve a typed slot in memory for the declared ${mission.languageLabel} variable.`,
          highlightedCodeLine: trimmedFirstLine,
          stateSnapshot: { address: "0x1040", status: "Allocated" },
        },
        {
          stepNumber: 2,
          title: "Assign Value to Memory",
          description: `Evaluate the right-hand expression and store the value inside the box.`,
          highlightedCodeLine: correctAnswerLabel,
          activeBranch: "true",
          stateSnapshot: { assigned: correctAnswerLabel },
        },
        {
          stepNumber: 3,
          title: "Read Stored Value Safely",
          description: `Downstream statements read the latest value directly from the memory box.`,
          outputSoFar: correctAnswerLabel,
          stateSnapshot: { result: correctAnswerLabel },
        },
      ];

    case "conditionals":
      return [
        {
          stepNumber: 1,
          title: "Load Condition Inputs",
          description: "Read the current values referenced inside the condition header.",
          highlightedCodeLine: trimmedFirstLine,
          stateSnapshot: { phase: "Evaluating inputs" },
        },
        {
          stepNumber: 2,
          title: "Evaluate Boolean Branch",
          description: "Test the comparison/boolean expression to determine TRUE or FALSE.",
          activeBranch: "true",
          stateSnapshot: { condition: "Evaluated" },
        },
        {
          stepNumber: 3,
          title: "Execute Active Branch",
          description: `Follow only the matching branch, producing \`${correctAnswerLabel}\`.`,
          outputSoFar: correctAnswerLabel,
          activeBranch: "true",
        },
      ];

    case "loops":
      return [
        {
          stepNumber: 1,
          title: "Initialize Loop State",
          description: "Set initial counter/iterator state before the first check.",
          highlightedCodeLine: trimmedFirstLine,
          activeIndex: 0,
          stateSnapshot: { iteration: "Start", state: "Initialized" },
        },
        {
          stepNumber: 2,
          title: "Execute Body & Update State",
          description: "Check condition -> run loop body -> advance counter or accumulator.",
          activeIndex: 1,
          activeBranch: "true",
          stateSnapshot: { iteration: "Active", update: "Counter/Accumulator updated" },
        },
        {
          stepNumber: 3,
          title: "Exit When Condition Turns False",
          description: `Terminate cleanly when loop bound is reached, yielding \`${correctAnswerLabel}\`.`,
          activeIndex: 2,
          activeBranch: "false",
          outputSoFar: correctAnswerLabel,
          stateSnapshot: { exit: "Done", final: correctAnswerLabel },
        },
      ];

    case "arrays":
      return [
        {
          stepNumber: 1,
          title: "Inspect Contiguous Indexed Slots",
          description: "Elements sit sequentially at indices 0, 1, 2, ...",
          activeIndex: 0,
          stateSnapshot: { cursor: "idx 0", bounds: "0..n-1" },
        },
        {
          stepNumber: 2,
          title: "Access or Transform Target Index",
          description: "Apply slice, comparison, or two-pointer rule cleanly within bounds.",
          activeIndex: 1,
          stateSnapshot: { cursor: "idx 1..k", guard: "In bounds" },
        },
        {
          stepNumber: 3,
          title: "Produce Final Sequence / Value",
          description: `Complete the array pass to obtain \`${correctAnswerLabel}\`.`,
          activeIndex: 2,
          outputSoFar: correctAnswerLabel,
        },
      ];

    case "pointers":
      return [
        {
          stepNumber: 1,
          title: "Target Exists at Memory Address",
          description: "The underlying variable resides at a specific address in memory.",
          stateSnapshot: { targetAddr: "0x7FF0", value: "Stored" },
        },
        {
          stepNumber: 2,
          title: "Pointer Captures Address (&)",
          description: "Pointer/reference binds to that target memory address (never dereference NULL!).",
          activeBranch: "true",
          stateSnapshot: { pointer: "-> 0x7FF0", nullCheck: "Verified" },
        },
        {
          stepNumber: 3,
          title: "Dereference Read / Write (*)",
          description: `Reading or updating through the pointer accesses the target directly: \`${correctAnswerLabel}\`.`,
          outputSoFar: correctAnswerLabel,
        },
      ];

    case "sql_table":
      return [
        {
          stepNumber: 1,
          title: "Scan Source Relation (FROM)",
          description: "Load rows from the target table or collection.",
          activeIndex: 0,
          stateSnapshot: { stage: "FROM / Scan" },
        },
        {
          stepNumber: 2,
          title: "Apply Filter / Grouping Predicate",
          description: "Eliminate non-matching rows with WHERE / GROUP BY / HAVING.",
          activeIndex: 1,
          activeBranch: "true",
          stateSnapshot: { stage: "WHERE / GROUP" },
        },
        {
          stepNumber: 3,
          title: "Project & Order Final Rows",
          description: `Select explicit columns and order output cleanly: \`${correctAnswerLabel}\`.`,
          activeIndex: 2,
          outputSoFar: correctAnswerLabel,
        },
      ];

    default:
      return [
        {
          stepNumber: 1,
          title: "Read Problem & Syntax",
          description: `Examine the ${mission.languageLabel} rules governing ${mission.topicTag ?? mission.title}.`,
          highlightedCodeLine: trimmedFirstLine,
        },
        {
          stepNumber: 2,
          title: "Trace Runtime Evaluation",
          description: mission.explanation,
          activeBranch: "true",
        },
        {
          stepNumber: 3,
          title: "Verified Result",
          description: `Confirmed valid outcome: \`${correctAnswerLabel}\`.`,
          outputSoFar: correctAnswerLabel,
        },
      ];
  }
}

/**
 * Produces a complete 7-part structured explanation and matched interactive diagram
 * for any mission question across all CODEVERSE coding worlds.
 */
export function buildRichExplanation(
  mission: MissionQuestion
): RichExplanation {
  if (mission.richExplanation) {
    return mission.richExplanation;
  }

  const diagramKind = detectDiagramKind(mission);
  let correctAnswer = "";
  let whyOthersIncorrect: string[] = [];
  let practicalExampleCode = "";

  if (mission.type === "multiple_choice" || mission.type === "predict_output") {
    correctAnswer = mission.options[mission.correctIndex] ?? "";
    whyOthersIncorrect = mission.options
      .map((opt, idx) => ({ opt, idx }))
      .filter((item) => item.idx !== mission.correctIndex)
      .map(
        (item) =>
          `Option "${item.opt}" is incorrect because it contradicts ${mission.languageLabel}'s behavior for ${mission.topicTag ?? mission.title}.`
      );
    practicalExampleCode =
      mission.codeSnippet ??
      `// ${mission.title} (${mission.languageLabel})\n// Verified choice: ${correctAnswer}`;
  } else if (mission.type === "find_error") {
    const buggyLine = mission.codeLines[mission.buggyLineNumber - 1]?.trim() ?? "";
    const fixText = mission.fixOptions[mission.correctFixIndex]?.trim() ?? "";
    correctAnswer = `Line ${mission.buggyLineNumber}: ${fixText}`;
    whyOthersIncorrect = [
      `Lines other than Line ${mission.buggyLineNumber} are already valid; replacing them does not fix \`${buggyLine}\`.`,
      ...mission.fixOptions
        .filter((_, idx) => idx !== mission.correctFixIndex)
        .map(
          (opt) =>
            `\`${opt.trim()}\` leaves a syntax error, type mismatch, or runtime bug unresolved.`
        ),
    ];
    practicalExampleCode = mission.codeLines
      .map((line, i) =>
        i + 1 === mission.buggyLineNumber
          ? mission.fixOptions[mission.correctFixIndex]
          : line
      )
      .join("\n");
  } else if (mission.type === "complete_code") {
    correctAnswer = mission.blanks
      .map((b) => `${b.label}: ${b.acceptedAnswers[0]}`)
      .join(" | ");
    const usedAnswers = new Set(
      mission.blanks.flatMap((b) => b.acceptedAnswers)
    );
    const distractors = mission.wordBank.filter((w) => !usedAnswers.has(w));
    whyOthersIncorrect =
      distractors.length > 0
        ? distractors.map(
            (d) =>
              `Token \`${d}\` does not match the required syntax or logic slot here.`
          )
        : [
            "Using tokens in the wrong blank reverses execution order or breaks syntax.",
          ];
    practicalExampleCode = mission.codeTemplate.replace(
      /___(\d+)___/g,
      (_, id) => {
        const b = mission.blanks.find((item) => item.id === id);
        return b?.acceptedAnswers[0] ?? "";
      }
    );
  } else {
    correctAnswer = mission.testCases
      .map((tc) => `${tc.inputPreview} -> ${tc.expectedOutput}`)
      .join(" | ");
    whyOthersIncorrect = mission.rules.map(
      (r) => `Omitting check "${r.label}": ${r.failureHint}`
    );
    practicalExampleCode = mission.solutionPreview;
  }

  const animationSteps = buildStepsForMission(
    diagramKind,
    mission,
    correctAnswer
  );

  return {
    correctAnswer,
    whyCorrect: mission.explanation,
    whyOthersIncorrect,
    stepByStepReasoning: animationSteps.map(
      (s) => `Step ${s.stepNumber} (${s.title}): ${s.description}`
    ),
    practicalExample: {
      title: `${mission.languageLabel} Working Pattern`,
      code: practicalExampleCode,
      caption: `Complete valid ${mission.languageLabel} pattern demonstrating ${mission.topicTag ?? mission.title}.`,
    },
    conceptToRemember: `${mission.title}: Always verify exact ${mission.languageLabel} syntax rules, boundary guards, and types before running.`,
    commonMistake:
      mission.type === "find_error"
        ? `Focusing on valid surrounding lines instead of the exact faulty statement on Line ${mission.buggyLineNumber}.`
        : mission.type === "predict_output"
          ? "Guessing output mentally without tracing variable updates step by step."
          : `Mixing up syntax from another programming language or skipping boundary checks in ${mission.languageLabel}.`,
    diagramKind,
    animationSteps,
  };
}
