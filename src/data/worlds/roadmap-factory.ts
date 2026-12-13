import type {
  AssessmentType,
  ChapterRoadmap,
  DifficultyStage,
  LevelDefinition,
  StageRoadmap,
} from "@/types/worlds";

export interface StageBlueprintInput {
  stage: DifficultyStage;
  stageIndex: 1 | 2 | 3;
  title: string;
  description: string;
  bossName: string;
  milestoneBadge: string;
  chapters: {
    title: string;
    summary: string;
    topics: string[];
    chapterTestTitle: string;
  }[];
}

export function getStageForLevel(levelNumber: number): DifficultyStage {
  if (levelNumber <= 50) return "Beginner";
  if (levelNumber <= 100) return "Intermediate";
  return "Advanced";
}

export function getChapterForLevel(levelNumber: number): number {
  return Math.ceil(levelNumber / 10);
}

export function getAssessmentTypeForLevel(
  levelNumber: number
): AssessmentType {
  if (levelNumber % 50 === 0) return "stage_boss";
  if (levelNumber % 10 === 0) return "chapter_test";
  return "level";
}

/**
 * Builds the unified 3-stage × 5-chapter (15 chapters, 150 levels) roadmap
 * consistently across every coding world:
 * - Stage 1: Beginner (Levels 1–50)
 * - Stage 2: Intermediate (Levels 51–100)
 * - Stage 3: Advanced (Levels 101–150)
 */
export function buildStagesFromBlueprints(
  blueprints: StageBlueprintInput[],
  playableLevels: LevelDefinition[]
): StageRoadmap[] {
  const playableNumbers = new Set(playableLevels.map((l) => l.levelNumber));

  return blueprints.map((bp) => {
    const startLevel = (bp.stageIndex - 1) * 50 + 1;
    const endLevel = bp.stageIndex * 50;

    const chapters: ChapterRoadmap[] = bp.chapters.map((ch, idx) => {
      const stageChapterNumber = idx + 1;
      const chapterNumber = (bp.stageIndex - 1) * 5 + stageChapterNumber;
      const chStart = startLevel + idx * 10;
      const chEnd = chStart + 9;
      let hasPlayable = false;
      for (let lvl = chStart; lvl <= chEnd; lvl += 1) {
        if (playableNumbers.has(lvl)) {
          hasPlayable = true;
          break;
        }
      }

      return {
        chapterNumber,
        stageChapterNumber,
        stage: bp.stage,
        title: ch.title,
        summary: ch.summary,
        startLevel: chStart,
        endLevel: chEnd,
        topics: ch.topics,
        chapterTestTitle: ch.chapterTestTitle,
        isPlayable: hasPlayable,
      };
    });

    return {
      stage: bp.stage,
      stageIndex: bp.stageIndex,
      title: bp.title,
      description: bp.description,
      startLevel,
      endLevel,
      bossName: bp.bossName,
      milestoneBadge: bp.milestoneBadge,
      chapters,
    };
  });
}

/**
 * Ensures every playable level includes stage, chapter, learning objectives,
 * interactive lesson briefing, and completion criteria without altering missions.
 */
export function enrichPlayableLevels(
  levels: LevelDefinition[]
): LevelDefinition[] {
  return levels.map((lvl) => {
    const stage = lvl.stage ?? getStageForLevel(lvl.levelNumber);
    const chapterNumber =
      lvl.chapterNumber ?? getChapterForLevel(lvl.levelNumber);
    const assessmentType =
      lvl.assessmentType ?? getAssessmentTypeForLevel(lvl.levelNumber);

    const firstCodeMission = lvl.missions.find(
      (m) => m.type === "coding_challenge"
    );
    const firstSnippetMission = lvl.missions.find(
      (m) => m.type === "predict_output" || m.type === "multiple_choice"
    );

    const defaultExampleCode =
      firstCodeMission && firstCodeMission.type === "coding_challenge"
        ? firstCodeMission.solutionPreview
        : firstSnippetMission &&
            (firstSnippetMission.type === "predict_output" ||
              firstSnippetMission.type === "multiple_choice") &&
            firstSnippetMission.codeSnippet
          ? firstSnippetMission.codeSnippet
          : `// ${lvl.title}: ${lvl.concepts.join(", ")}`;

    const learningObjectives = lvl.learningObjectives ?? [
      `Understand and apply ${lvl.concepts.slice(0, 2).join(" and ")} in real problems.`,
      `Identify common pitfalls and trace execution accurately.`,
      assessmentType === "stage_boss"
        ? `Synthesize all ${stage} stage skills to defeat ${lvl.bossName}.`
        : assessmentType === "chapter_test"
          ? `Pass the Chapter ${chapterNumber} assessment to unlock the next chapter.`
          : `Complete all practice missions and defeat ${lvl.bossName}.`,
    ];

    const lesson = lvl.lesson ?? {
      summary: `${lvl.subtitle}. Mastering ${lvl.concepts.join(", ")} builds reliable problem-solving foundations for ${stage} Stage Chapter ${chapterNumber}.`,
      keyPoints: lvl.concepts.map(
        (concept) =>
          `Core focus: ${concept} — inspect syntax, edge cases, and expected behavior.`
      ),
      examples: [
        {
          title: `${lvl.title} Reference Pattern`,
          code: defaultExampleCode,
          explanation: `Study how ${lvl.concepts[0] ?? lvl.title} works before starting the interactive missions.`,
        },
      ],
    };

    const completionCriteria =
      lvl.completionCriteria ??
      (assessmentType === "stage_boss"
        ? `Pass all Stage ${stage} Boss synthesis missions to earn the "${lvl.milestoneBadge ?? `${stage} Champion`}" badge and unlock the next stage.`
        : assessmentType === "chapter_test"
          ? `Pass the Chapter ${chapterNumber} Test to earn +${lvl.xpReward} XP and unlock Chapter ${chapterNumber + 1}.`
          : `Complete all ${lvl.missions.length} interactive missions and defeat ${lvl.bossName}.`);

    return {
      ...lvl,
      stage,
      chapterNumber,
      assessmentType,
      learningObjectives,
      lesson,
      completionCriteria,
    };
  });
}
