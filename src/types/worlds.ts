export type WorldSlug =
  | "python"
  | "c"
  | "cpp"
  | "java"
  | "javascript"
  | "html"
  | "css"
  | "responsive-web-design"
  | "react"
  | "nodejs"
  | "typescript"
  | "sql"
  | "mysql"
  | "postgresql"
  | "mongodb"
  | "dsa"
  | "oop"
  | "problem-solving"
  | "git-github"
  | "ai"
  | "machine-learning"
  | "data-science"
  | "numpy"
  | "pandas"
  | "web-development"
  | "aiml";

export type DifficultyStage = "Beginner" | "Intermediate" | "Advanced";

export type WorldCategory =
  | "Programming"
  | "Web Development"
  | "Databases"
  | "Computer Science"
  | "Advanced Technology";

export type WorldDifficulty = "Beginner" | "Intermediate" | "Advanced";
export type LevelDifficulty = "Easy" | "Medium" | "Hard" | "Boss Tier";

export type AssessmentType = "level" | "chapter_test" | "stage_boss";

export type QuestionType =
  | "multiple_choice"
  | "predict_output"
  | "find_error"
  | "complete_code"
  | "coding_challenge";

export interface ChallengeRule {
  id: string;
  label: string;
  pattern: string;
  regexFlags?: string;
  failureHint: string;
}

export interface ChallengeTestCase {
  label: string;
  inputPreview: string;
  expectedOutput: string;
}

export type ConceptDiagramKind =
  | "variables"
  | "data_types"
  | "operators"
  | "conditionals"
  | "loops"
  | "functions"
  | "arrays"
  | "pointers"
  | "linked_list"
  | "stack_queue"
  | "tree_graph"
  | "sql_table"
  | "oop"
  | "web_dom";

export interface ExecutionTraceStep {
  stepNumber: number;
  title: string;
  description: string;
  highlightedCodeLine?: string;
  stateSnapshot?: Record<string, string>;
  outputSoFar?: string;
  activeBranch?: "true" | "false";
  activeIndex?: number;
}

export interface RichExplanation {
  correctAnswer: string;
  whyCorrect: string;
  whyOthersIncorrect: string[];
  stepByStepReasoning: string[];
  practicalExample: {
    title: string;
    code: string;
    caption: string;
  };
  conceptToRemember: string;
  commonMistake: string;
  diagramKind: ConceptDiagramKind;
  animationSteps: ExecutionTraceStep[];
}

export interface BaseMission {
  id: string;
  type: QuestionType;
  title: string;
  prompt: string;
  languageLabel: string;
  explanation: string;
  richExplanation?: RichExplanation;
  topicTag?: string;
  hints?: string[];
  isBoss?: boolean;
  bossName?: string;
  bossTitle?: string;
}

export interface MultipleChoiceMission extends BaseMission {
  type: "multiple_choice";
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
}

export interface PredictOutputMission extends BaseMission {
  type: "predict_output";
  codeSnippet: string;
  options: string[];
  correctIndex: number;
}

export interface FindErrorMission extends BaseMission {
  type: "find_error";
  codeLines: string[];
  buggyLineNumber: number;
  fixOptions: string[];
  correctFixIndex: number;
}

export interface CompleteCodeMission extends BaseMission {
  type: "complete_code";
  codeTemplate: string;
  blanks: {
    id: string;
    label: string;
    acceptedAnswers: string[];
    placeholder: string;
  }[];
  wordBank: string[];
}

export interface CodingChallengeMission extends BaseMission {
  type: "coding_challenge";
  starterCode: string;
  solutionPreview: string;
  rules: ChallengeRule[];
  bannedPatterns?: {
    pattern: string;
    regexFlags?: string;
    reason: string;
  }[];
  testCases: ChallengeTestCase[];
}

export type MissionQuestion =
  | MultipleChoiceMission
  | PredictOutputMission
  | FindErrorMission
  | CompleteCodeMission
  | CodingChallengeMission;

export interface LessonExample {
  title: string;
  code: string;
  explanation: string;
}

export interface LevelLesson {
  summary: string;
  keyPoints: string[];
  examples: LessonExample[];
}

export interface LevelDefinition {
  levelNumber: number;
  stage?: DifficultyStage;
  chapterNumber?: number;
  assessmentType?: AssessmentType;
  title: string;
  subtitle: string;
  difficulty: LevelDifficulty;
  xpReward: number;
  coinReward: number;
  milestoneBadge?: string;
  concepts: string[];
  learningObjectives?: string[];
  lesson?: LevelLesson;
  completionCriteria?: string;
  bossName: string;
  bossTitle: string;
  missions: MissionQuestion[];
}

export interface ChapterRoadmap {
  chapterNumber: number; // 1..25 globally across the world
  stageChapterNumber: number; // 1..5 within the stage
  stage: DifficultyStage;
  title: string;
  summary: string;
  startLevel: number;
  endLevel: number;
  topics: string[];
  chapterTestTitle: string;
  isPlayable: boolean;
}

export interface StageRoadmap {
  stage: DifficultyStage;
  stageIndex: number; // 1..5
  title: string;
  description: string;
  startLevel: number; // 1, 51, 101, 151, 201
  endLevel: number; // 50, 100, 150, 200, 250
  bossName: string;
  milestoneBadge: string;
  chapters: ChapterRoadmap[];
}

export interface PlacementQuestion {
  id: string;
  targetStage: DifficultyStage;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WorldDefinition {
  slug: WorldSlug;
  name: string;
  category: WorldCategory;
  realmTag: string;
  shortDescription: string;
  difficulty: WorldDifficulty;
  supportedStages?: DifficultyStage[];
  totalLevels: number; // 150 across 3 consistent stages (Beginner, Intermediate, Advanced)
  playableLevelsCount?: number;
  accent: "cyan" | "purple" | "indigo" | "teal";
  unlockRequirementText?: string;
  minXpToUnlock: number;
  stages: StageRoadmap[];
  levels: LevelDefinition[];
  placementQuestions?: PlacementQuestion[];
}

export interface UserLevelProgress {
  world_slug: WorldSlug;
  level_number: number;
  stars_earned: number;
  xp_earned: number;
  boss_defeated: boolean;
  assessment_type?: AssessmentType;
  bonus_coins?: number;
  completed_at: string;
}

export interface UserWorldState {
  world_slug: WorldSlug;
  unlocked_up_to_level: number;
  placement_stage: DifficultyStage | null;
  unlocked_badges: string[];
  weak_topics: string[];
}

export interface TopicTelemetryRow {
  world_slug: WorldSlug;
  topic: string;
  attempts: number;
  correct_count: number;
  hints_used: number;
  total_time_ms?: number;
  consecutive_misses?: number;
  recent_outcomes?: boolean[];
  last_practiced_at?: string | null;
}

export interface LearningAttemptEventRow {
  id?: string;
  world_slug: WorldSlug;
  level_number: number | null;
  mission_id: string | null;
  question_type: QuestionType | null;
  topic: string;
  is_correct: boolean;
  attempt_number: number;
  hints_used: number;
  duration_ms: number;
  created_at: string;
}
