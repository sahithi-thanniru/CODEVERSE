export type BattleDifficulty = "Easy" | "Medium" | "Hard";
export type BattleLanguage =
  | "Python"
  | "JavaScript"
  | "Java"
  | "C"
  | "C++"
  | "SQL";

export interface BattleSampleTest {
  id: string;
  label: string;
  inputPreview: string;
  expectedOutput: string;
}

export interface BattleLanguageTemplate {
  language: BattleLanguage;
  starterCode: string;
}

export interface BattleChallengePublic {
  id: string;
  title: string;
  difficulty: BattleDifficulty;
  timeLimitSeconds: number;
  description: string;
  constraints: string[];
  sampleTests: BattleSampleTest[];
  supportedLanguages: BattleLanguageTemplate[];
}

export const BATTLE_CHALLENGES_PUBLIC: BattleChallengePublic[] = [
  {
    id: "battle-two-sum-pairs",
    title: "Neon Pair Sum Finder",
    difficulty: "Easy",
    timeLimitSeconds: 180,
    description:
      "Implement `findPairIndices(nums, target)` (or `find_pair_indices` in Python) to return the two 0-based indices whose values add up to `target` using an O(n) hash lookup.",
    constraints: [
      "Time Complexity Target: O(n)",
      "Avoid brute-force nested loops where map/dict lookup applies",
      "Handle negative numbers cleanly",
    ],
    sampleTests: [
      {
        id: "s1",
        label: "Sample 1: Positive values",
        inputPreview: "nums = [2, 7, 11, 15], target = 9",
        expectedOutput: "[0, 1]",
      },
      {
        id: "s2",
        label: "Sample 2: Non-adjacent pair",
        inputPreview: "nums = [3, 2, 4], target = 6",
        expectedOutput: "[1, 2]",
      },
    ],
    supportedLanguages: [
      {
        language: "Python",
        starterCode: `def find_pair_indices(nums, target):\n    seen = {}\n    # Track value -> index and return [seen[need], i]\n    pass\n`,
      },
      {
        language: "JavaScript",
        starterCode: `function findPairIndices(nums, target) {\n  const seen = new Map();\n  // Track complement in seen Map and return [idx, i]\n}\n`,
      },
      {
        language: "Java",
        starterCode: `import java.util.*;\n\nclass Solution {\n  public int[] findPairIndices(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    return new int[]{};\n  }\n}\n`,
      },
    ],
  },
  {
    id: "battle-max-streak",
    title: "Signal Burst Streak",
    difficulty: "Medium",
    timeLimitSeconds: 240,
    description:
      "Implement `maxEnergyStreak(signals)` / `max_energy_streak(signals)` to compute the longest contiguous streak of positive numbers (`> 0`) in the telemetry array.",
    constraints: [
      "Single linear scan O(n) with O(1) extra space",
      "Reset current streak counter when value <= 0",
      "Track and return the maximum streak length",
    ],
    sampleTests: [
      {
        id: "s1",
        label: "Sample 1: Mixed bursts",
        inputPreview: "signals = [4, 2, -1, 7, 8, 3, 0, 5]",
        expectedOutput: "3",
      },
      {
        id: "s2",
        label: "Sample 2: All zero or negative",
        inputPreview: "signals = [0, -2, -5]",
        expectedOutput: "0",
      },
    ],
    supportedLanguages: [
      {
        language: "Python",
        starterCode: `def max_energy_streak(signals):\n    best = 0\n    current = 0\n    # Iterate signals, update current when x > 0 else reset\n    return best\n`,
      },
      {
        language: "JavaScript",
        starterCode: `function maxEnergyStreak(signals) {\n  let best = 0;\n  let current = 0;\n  // Loop and update best = Math.max(best, current)\n  return best;\n}\n`,
      },
      {
        language: "C++",
        starterCode: `#include <vector>\n#include <algorithm>\nint maxEnergyStreak(const std::vector<int>& signals) {\n  int best = 0, current = 0;\n  // Single scan updating current & best\n  return best;\n}\n`,
      },
      {
        language: "C",
        starterCode: `int maxEnergyStreak(const int* signals, int n) {\n  int best = 0, current = 0;\n  // Single loop over signals[i]\n  return best;\n}\n`,
      },
    ],
  },
  {
    id: "battle-sql-top-champions",
    title: "Arena Ranking Query",
    difficulty: "Hard",
    timeLimitSeconds: 240,
    description:
      "Write a SQL query returning `world_slug`, `COUNT(*) AS clears`, and `AVG(xp_earned) AS avg_xp` from `world_progress`, grouped by `world_slug`, keeping worlds with at least 2 clears, sorted descending by `clears`.",
    constraints: [
      "Must aggregate from `world_progress`",
      "Group with `GROUP BY world_slug` and filter groups via `HAVING`",
      "Order results with `ORDER BY clears DESC`",
    ],
    sampleTests: [
      {
        id: "s1",
        label: "Sample 1: Aggregation columns",
        inputPreview: "world_progress rows",
        expectedOutput: "world_slug, clears, avg_xp",
      },
      {
        id: "s2",
        label: "Sample 2: Group threshold",
        inputPreview: "HAVING COUNT(*) >= 2",
        expectedOutput: "Filtered grouped worlds",
      },
    ],
    supportedLanguages: [
      {
        language: "SQL",
        starterCode: `-- Select world_slug, COUNT(*) AS clears, AVG(xp_earned) AS avg_xp\nSELECT world_slug\nFROM world_progress;\n`,
      },
    ],
  },
];

export function getPublicBattleChallenge(
  id: string
): BattleChallengePublic | null {
  return BATTLE_CHALLENGES_PUBLIC.find((c) => c.id === id) ?? null;
}

export function getRandomChallengeForDifficulty(
  difficulty: BattleDifficulty
): BattleChallengePublic {
  const match = BATTLE_CHALLENGES_PUBLIC.find(
    (c) => c.difficulty === difficulty
  );
  return match ?? BATTLE_CHALLENGES_PUBLIC[0];
}
