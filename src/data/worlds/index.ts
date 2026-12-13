import { AIML_WORLD } from "@/data/worlds/aiml";
import { C_WORLD } from "@/data/worlds/c";
import { CPP_WORLD } from "@/data/worlds/cpp";
import {
  AI_WORLD,
  DATA_SCIENCE_WORLD,
  GIT_GITHUB_WORLD,
  MACHINE_LEARNING_WORLD,
  NUMPY_WORLD,
  OOP_WORLD,
  PANDAS_WORLD,
  PROBLEM_SOLVING_WORLD,
} from "@/data/worlds/cs-ai-worlds";
import { DSA_WORLD } from "@/data/worlds/dsa";
import { JAVA_WORLD } from "@/data/worlds/java";
import { JAVASCRIPT_WORLD } from "@/data/worlds/javascript";
import { PYTHON_WORLD } from "@/data/worlds/python";
import { SQL_WORLD } from "@/data/worlds/sql";
import {
  CSS_WORLD,
  HTML_WORLD,
  MONGODB_WORLD,
  MYSQL_WORLD,
  NODEJS_WORLD,
  POSTGRESQL_WORLD,
  REACT_WORLD,
  RESPONSIVE_WEB_WORLD,
  TYPESCRIPT_WORLD,
} from "@/data/worlds/web-database-worlds";
import { WEB_DEVELOPMENT_WORLD } from "@/data/worlds/web-development";
import type { ExperienceLevel } from "@/types/profile";
import type {
  DifficultyStage,
  LevelDefinition,
  StageRoadmap,
  UserLevelProgress,
  UserWorldState,
  WorldCategory,
  WorldDefinition,
  WorldSlug,
} from "@/types/worlds";

export const WORLD_CATEGORIES_ORDER: WorldCategory[] = [
  "Programming",
  "Web Development",
  "Databases",
  "Computer Science",
  "Advanced Technology",
];

/**
 * The 24 canonical CODEVERSE Coding Worlds across all 5 curriculum categories,
 * every one standardized to Beginner (1–50), Intermediate (51–100), and Advanced (101–150).
 */
export const CODING_WORLDS_LIST: WorldDefinition[] = [
  // Programming
  PYTHON_WORLD,
  C_WORLD,
  CPP_WORLD,
  JAVA_WORLD,
  JAVASCRIPT_WORLD,
  // Web Development
  HTML_WORLD,
  CSS_WORLD,
  RESPONSIVE_WEB_WORLD,
  REACT_WORLD,
  NODEJS_WORLD,
  TYPESCRIPT_WORLD,
  // Databases
  SQL_WORLD,
  MYSQL_WORLD,
  POSTGRESQL_WORLD,
  MONGODB_WORLD,
  // Computer Science
  DSA_WORLD,
  OOP_WORLD,
  PROBLEM_SOLVING_WORLD,
  GIT_GITHUB_WORLD,
  // Advanced Technology
  AI_WORLD,
  MACHINE_LEARNING_WORLD,
  DATA_SCIENCE_WORLD,
  NUMPY_WORLD,
  PANDAS_WORLD,
];

/**
 * Full slug map including legacy combined worlds (`web-development`, `aiml`)
 * so existing user progress and routes remain 100% intact.
 */
export const WORLDS_BY_SLUG: Record<WorldSlug, WorldDefinition> = {
  python: PYTHON_WORLD,
  c: C_WORLD,
  cpp: CPP_WORLD,
  java: JAVA_WORLD,
  javascript: JAVASCRIPT_WORLD,
  html: HTML_WORLD,
  css: CSS_WORLD,
  "responsive-web-design": RESPONSIVE_WEB_WORLD,
  react: REACT_WORLD,
  nodejs: NODEJS_WORLD,
  typescript: TYPESCRIPT_WORLD,
  sql: SQL_WORLD,
  mysql: MYSQL_WORLD,
  postgresql: POSTGRESQL_WORLD,
  mongodb: MONGODB_WORLD,
  dsa: DSA_WORLD,
  oop: OOP_WORLD,
  "problem-solving": PROBLEM_SOLVING_WORLD,
  "git-github": GIT_GITHUB_WORLD,
  ai: AI_WORLD,
  "machine-learning": MACHINE_LEARNING_WORLD,
  "data-science": DATA_SCIENCE_WORLD,
  numpy: NUMPY_WORLD,
  pandas: PANDAS_WORLD,
  "web-development": WEB_DEVELOPMENT_WORLD,
  aiml: AIML_WORLD,
};

export const ALL_WORLDS_FOR_ROUTING: WorldDefinition[] =
  Object.values(WORLDS_BY_SLUG);

export function getWorldBySlug(slug: string): WorldDefinition | null {
  if (slug in WORLDS_BY_SLUG) {
    return WORLDS_BY_SLUG[slug as WorldSlug];
  }
  return null;
}

export function getLevelFromWorld(
  world: WorldDefinition,
  levelNumber: number
): LevelDefinition | null {
  return (
    world.levels.find((lvl) => lvl.levelNumber === levelNumber) ?? null
  );
}

export function getStartingLevelForExperience(
  experienceLevel?: ExperienceLevel | null
): number {
  switch (experienceLevel) {
    case "Intermediate":
      return 51;
    case "Advanced":
    case "Expert":
      return 101;
    case "Basic":
    case "Beginner":
    default:
      return 1;
  }
}

export function isWorldUnlocked(
  world: WorldDefinition,
  userXp: number,
  experienceLevel?: ExperienceLevel | null
): boolean {
  if (world.minXpToUnlock <= 0) return true;
  if (userXp >= world.minXpToUnlock) return true;
  if (
    experienceLevel === "Intermediate" ||
    experienceLevel === "Advanced" ||
    experienceLevel === "Expert"
  ) {
    return true;
  }
  return false;
}

export function getCompletedLevelsSet(
  progressRows: UserLevelProgress[],
  worldSlug: WorldSlug
): Set<number> {
  return new Set(
    progressRows
      .filter((row) => row.world_slug === worldSlug)
      .map((row) => row.level_number)
  );
}

export function computeUnlockedUpToLevel(
  completedLevels: Set<number>,
  worldState?: UserWorldState | null
): number {
  let maxCompleted = 0;
  completedLevels.forEach((lvl) => {
    if (lvl > maxCompleted) maxCompleted = lvl;
  });

  const sequentialUnlock = Math.min(150, Math.max(1, maxCompleted + 1));
  const stateUnlock = Math.min(150, worldState?.unlocked_up_to_level ?? 1);
  return Math.max(1, sequentialUnlock, stateUnlock);
}

export function isLevelUnlocked(
  levelNumber: number,
  completedLevels: Set<number>,
  worldUnlocked: boolean,
  unlockedUpToLevel = 1
): boolean {
  if (!worldUnlocked) return false;
  if (levelNumber <= 1) return true;
  if (levelNumber <= unlockedUpToLevel) return true;
  if (completedLevels.has(levelNumber)) return true;
  return completedLevels.has(levelNumber - 1);
}

export function getStageProgress(
  stage: StageRoadmap,
  completedLevels: Set<number>,
  unlockedUpToLevel: number
): {
  completedCount: number;
  totalCount: number;
  percentage: number;
  isUnlocked: boolean;
  isCompleted: boolean;
} {
  let completedCount = 0;
  for (let lvl = stage.startLevel; lvl <= stage.endLevel; lvl += 1) {
    if (completedLevels.has(lvl)) completedCount += 1;
  }
  const totalCount = stage.endLevel - stage.startLevel + 1;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const isUnlocked =
    stage.startLevel === 1 || unlockedUpToLevel >= stage.startLevel;
  const isCompleted = completedLevels.has(stage.endLevel);

  return {
    completedCount,
    totalCount,
    percentage,
    isUnlocked,
    isCompleted,
  };
}

export function computeLevelFromXp(totalXp: number): number {
  return Math.max(1, Math.floor(totalXp / 250) + 1);
}

export const DIFFICULTY_STAGES_ORDER: DifficultyStage[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];
