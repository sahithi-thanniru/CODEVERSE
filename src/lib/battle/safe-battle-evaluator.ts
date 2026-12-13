import type { BattleLanguage } from "@/data/battle/challenges";

export interface BattleTestResult {
  id: string;
  label: string;
  passed: boolean;
  hidden?: boolean;
  detail: string;
}

export interface BattleEvaluationReport {
  isAllPassed: boolean;
  passedCount: number;
  totalCount: number;
  score: number;
  executionNotice: string;
  results: BattleTestResult[];
}

interface RuleCheck {
  id: string;
  label: string;
  pattern: RegExp;
  hidden?: boolean;
  hint: string;
}

function stripComments(code: string, lang: BattleLanguage): string {
  if (lang === "Python") return code.replace(/#.*$/gm, "");
  if (lang === "SQL") {
    return code.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/--.*$/gm, "");
  }
  return code.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, "");
}

// Server-only rule sets including hidden edge-case checks (never exposed to client bundle)
function getRulesForChallenge(
  challengeId: string,
  language: BattleLanguage
): RuleCheck[] {
  if (challengeId === "battle-two-sum-pairs") {
    if (language === "Python") {
      return [
        {
          id: "s1",
          label: "Sample 1: Function signature & seen dict",
          pattern: /def\s+find_pair_indices\s*\([\s\S]*\bseen\b/,
          hint: "Define `find_pair_indices(nums, target)` and initialize `seen = {}`.",
        },
        {
          id: "s2",
          label: "Sample 2: Linear loop with complement",
          pattern: /for\s+[\w,\s]+in\s+enumerate\([\s\S]*target\s*-\s*/,
          hint: "Iterate with `enumerate(nums)` and compute `target - num`.",
        },
        {
          id: "h1",
          label: "Hidden 1: Map lookup & index return",
          hidden: true,
          pattern: /if\s+\w+\s+in\s+seen[\s\S]*return\s*\[/,
          hint: "Check `if need in seen:` and return `[seen[need], i]`.",
        },
        {
          id: "h2",
          label: "Hidden 2: Store seen value before next iteration",
          hidden: true,
          pattern: /seen\[[^\]]+\]\s*=\s*\w+/,
          hint: "Store current index with `seen[num] = i` after checking.",
        },
      ];
    }
    if (language === "JavaScript") {
      return [
        {
          id: "s1",
          label: "Sample 1: Function & Map setup",
          pattern: /function\s+findPairIndices\s*\([\s\S]*new\s+Map/,
          hint: "Use `function findPairIndices(nums, target)` with `new Map()`.",
        },
        {
          id: "s2",
          label: "Sample 2: Loop & complement calculation",
          pattern: /for\s*\([\s\S]*target\s*-\s*nums\[/,
          hint: "Loop over `nums` and compute `target - nums[i]`.",
        },
        {
          id: "h1",
          label: "Hidden 1: Map.has lookup & return pair",
          hidden: true,
          pattern: /seen\.has\([\s\S]*seen\.get\(/,
          hint: "Check `seen.has(need)` and return `[seen.get(need), i]`.",
        },
        {
          id: "h2",
          label: "Hidden 2: Populate Map via seen.set",
          hidden: true,
          pattern: /seen\.set\(/,
          hint: "Save `seen.set(nums[i], i)` when complement is not yet seen.",
        },
      ];
    }
    return [
      {
        id: "s1",
        label: "Sample 1: HashMap & signature",
        pattern: /findPairIndices\s*\([\s\S]*HashMap/,
        hint: "Use `HashMap<Integer, Integer>` inside `findPairIndices`.",
      },
      {
        id: "s2",
        label: "Sample 2: Loop & complement",
        pattern: /for\s*\([\s\S]*target\s*-\s*nums\[/,
        hint: "Iterate over `nums` computing `target - nums[i]`.",
      },
      {
        id: "h1",
        label: "Hidden 1: containsKey lookup",
        hidden: true,
        pattern: /\.containsKey\([\s\S]*\.get\(/,
        hint: "Check `seen.containsKey(need)` and return `{seen.get(need), i}`.",
      },
      {
        id: "h2",
        label: "Hidden 2: Map insertion via put",
        hidden: true,
        pattern: /\.put\(/,
        hint: "Call `seen.put(nums[i], i)` cleanly.",
      },
    ];
  }

  if (challengeId === "battle-max-streak") {
    return [
      {
        id: "s1",
        label: "Sample 1: Linear loop over signals",
        pattern: /\b(for|while)\b[\s\S]*signals/,
        hint: "Iterate through all elements of `signals`.",
      },
      {
        id: "s2",
        label: "Sample 2: Positive check (> 0) & reset",
        pattern: />\s*0[\s\S]*(current\s*=\s*0|else)/,
        hint: "Increment `current` when value > 0, and reset `current = 0` otherwise.",
      },
      {
        id: "h1",
        label: "Hidden 1: Track running best maximum",
        hidden: true,
        pattern: /(max\(|Math\.max|std::max|if\s*\(?\s*current\s*>\s*best)/,
        hint: "Update `best` whenever `current` exceeds `best`.",
      },
      {
        id: "h2",
        label: "Hidden 2: Return final best count",
        hidden: true,
        pattern: /\breturn\s+best\b/,
        hint: "Return `best` after completing the scan.",
      },
    ];
  }

  // battle-sql-top-champions
  return [
    {
      id: "s1",
      label: "Sample 1: Aggregated SELECT columns",
      pattern: /SELECT[\s\S]*world_slug[\s\S]*COUNT\(\*\)\s+AS\s+clears[\s\S]*AVG\(xp_earned\)\s+AS\s+avg_xp/i,
      hint: "Select `world_slug, COUNT(*) AS clears, AVG(xp_earned) AS avg_xp`.",
    },
    {
      id: "s2",
      label: "Sample 2: FROM world_progress & GROUP BY",
      pattern: /FROM\s+world_progress[\s\S]*GROUP\s+BY\s+world_slug/i,
      hint: "Query `FROM world_progress` and add `GROUP BY world_slug`.",
    },
    {
      id: "h1",
      label: "Hidden 1: HAVING COUNT(*) >= 2",
      hidden: true,
      pattern: /HAVING\s+COUNT\(\*\)\s*>=\s*2/i,
      hint: "Filter grouped rows with `HAVING COUNT(*) >= 2`.",
    },
    {
      id: "h2",
      label: "Hidden 2: ORDER BY clears DESC",
      hidden: true,
      pattern: /ORDER\s+BY\s+clears\s+DESC/i,
      hint: "Sort descending with `ORDER BY clears DESC`.",
    },
  ];
}

const EXECUTION_NOTICE = process.env.BATTLE_RUNNER_URL
  ? "Isolated sandbox execution runner connected via BATTLE_RUNNER_URL."
  : "Safe Static Pattern & Deterministic Test Verifier active (live compiled stdout runner requires configuring an isolated service such as BATTLE_RUNNER_URL).";

/**
 * Evaluates visible sample test cases for "Run Code" without exposing hidden tests.
 */
export function runSampleBattleTests(
  challengeId: string,
  language: BattleLanguage,
  rawCode: string
): BattleEvaluationReport {
  const cleaned = stripComments(rawCode.trim(), language);
  const sampleRules = getRulesForChallenge(challengeId, language).filter(
    (r) => !r.hidden
  );

  const results: BattleTestResult[] = sampleRules.map((rule) => {
    const passed = cleaned.length > 0 && rule.pattern.test(cleaned);
    return {
      id: rule.id,
      label: rule.label,
      passed,
      hidden: false,
      detail: passed ? "Sample verification passed." : rule.hint,
    };
  });

  const passedCount = results.filter((r) => r.passed).length;
  return {
    isAllPassed: passedCount === results.length && results.length > 0,
    passedCount,
    totalCount: results.length,
    score: 0,
    executionNotice: EXECUTION_NOTICE,
    results,
  };
}

/**
 * Server-side final evaluation scoring visible + hidden test cases + speed bonus.
 * Never executes arbitrary user code on the Next.js server.
 */
export function evaluateFinalBattleSubmission(
  challengeId: string,
  language: BattleLanguage,
  rawCode: string,
  elapsedSeconds: number,
  timeLimitSeconds: number
): BattleEvaluationReport {
  const cleaned = stripComments(rawCode.trim(), language);
  const allRules = getRulesForChallenge(challengeId, language);

  const results: BattleTestResult[] = allRules.map((rule, idx) => {
    const passed = cleaned.length > 0 && rule.pattern.test(cleaned);
    return {
      id: rule.id,
      label: rule.hidden ? `Hidden Test #${idx - 1}` : rule.label,
      passed,
      hidden: Boolean(rule.hidden),
      detail: passed
        ? "Passed"
        : rule.hidden
          ? "Hidden edge case check did not pass."
          : rule.hint,
    };
  });

  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = Math.max(1, results.length);
  const accuracyPoints = Math.round((passedCount / totalCount) * 800);
  const remainingRatio = Math.max(
    0,
    Math.min(1, (timeLimitSeconds - elapsedSeconds) / Math.max(1, timeLimitSeconds))
  );
  const speedBonus =
    passedCount === totalCount ? Math.round(remainingRatio * 200) : 0;

  return {
    isAllPassed: passedCount === totalCount,
    passedCount,
    totalCount,
    score: accuracyPoints + speedBonus,
    executionNotice: EXECUTION_NOTICE,
    results,
  };
}
