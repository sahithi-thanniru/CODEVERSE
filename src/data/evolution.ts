export type EvolutionStageId =
  | "rookie"
  | "skilled"
  | "elite"
  | "master"
  | "legendary";

export interface EvolutionStageMeta {
  id: EvolutionStageId;
  stageNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  minLevels: number;
  appearanceSummary: string;
  perks: string[];
  badgeCls: string;
  accentHex: string;
}

export const EVOLUTION_STAGES: EvolutionStageMeta[] = [
  {
    id: "rookie",
    stageNumber: 1,
    title: "Rookie",
    minLevels: 0,
    appearanceSummary: "Standard starter outfit and clean base portrait.",
    perks: ["Base Hero Outfit", "Starter Emblem"],
    badgeCls: "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)]",
    accentHex: "#777777",
  },
  {
    id: "skilled",
    stageNumber: 2,
    title: "Skilled",
    minLevels: 10,
    appearanceSummary:
      "Tactical shoulder trim, glowing comms visor flare, and upgraded outfit accents.",
    perks: ["Tactical Shoulder Trim", "Glowing Cyber Crest", "Holo Collar"],
    badgeCls: "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]",
    accentHex: "#78968D",
  },
  {
    id: "elite",
    stageNumber: 3,
    title: "Elite",
    minLevels: 25,
    appearanceSummary:
      "Sculpted energy armor pauldrons, luminous chest reactor, and rune details.",
    perks: ["Circuit Armor Pauldrons", "Luminous Chest Core", "Rune Sigils"],
    badgeCls: "border-stone-300 bg-stone-100 text-stone-800",
    accentHex: "#292929",
  },
  {
    id: "master",
    stageNumber: 4,
    title: "Master",
    minLevels: 50,
    appearanceSummary:
      "Orbiting holographic aura rings, radiant crest flares, and energy wisps.",
    perks: ["Orbiting Aura Halo", "Radiant Visor Surge", "Arcane Energy Wisps"],
    badgeCls: "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]",
    accentHex: "#A77B83",
  },
  {
    id: "legendary",
    stageNumber: 5,
    title: "Legendary",
    minLevels: 100,
    appearanceSummary:
      "Full mythic transformation with luminous wings, hovering star crown, and rising particles.",
    perks: [
      "Luminous Energy Wings",
      "Celestial Star Crown",
      "Rising Aura Particles",
    ],
    badgeCls: "border-amber-300 bg-amber-50 text-amber-800",
    accentHex: "#B45309",
  },
];

export interface EvolutionProgressInfo {
  completedLevels: number;
  currentStage: EvolutionStageMeta;
  nextStage: EvolutionStageMeta | null;
  levelsToNext: number;
  progressPercent: number;
}

export interface EvolutionHistoryEntry {
  stage: EvolutionStageMeta;
  unlockedAt: string | null;
  unlockedVia: string;
}

/**
 * Computes authoritative evolution stage strictly from server-verified
 * completed learning levels in `world_progress`.
 */
export function resolveEvolutionStage(
  completedLevelsCount: number
): EvolutionStageMeta {
  const safeCount = Math.max(0, Math.floor(completedLevelsCount || 0));
  for (let i = EVOLUTION_STAGES.length - 1; i >= 0; i -= 1) {
    if (safeCount >= EVOLUTION_STAGES[i].minLevels) {
      return EVOLUTION_STAGES[i];
    }
  }
  return EVOLUTION_STAGES[0];
}

export function getEvolutionStageById(
  id?: EvolutionStageId | string | null
): EvolutionStageMeta {
  return EVOLUTION_STAGES.find((s) => s.id === id) ?? EVOLUTION_STAGES[0];
}

export function computeEvolutionProgress(
  completedLevelsCount: number
): EvolutionProgressInfo {
  const safeCount = Math.max(0, Math.floor(completedLevelsCount || 0));
  const currentStage = resolveEvolutionStage(safeCount);
  const currentIdx = EVOLUTION_STAGES.findIndex(
    (s) => s.id === currentStage.id
  );
  const nextStage =
    currentIdx >= 0 && currentIdx < EVOLUTION_STAGES.length - 1
      ? EVOLUTION_STAGES[currentIdx + 1]
      : null;

  if (!nextStage) {
    return {
      completedLevels: safeCount,
      currentStage,
      nextStage: null,
      levelsToNext: 0,
      progressPercent: 100,
    };
  }

  const span = Math.max(1, nextStage.minLevels - currentStage.minLevels);
  const gainedInTier = Math.max(0, safeCount - currentStage.minLevels);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((gainedInTier / span) * 100))
  );

  return {
    completedLevels: safeCount,
    currentStage,
    nextStage,
    levelsToNext: Math.max(0, nextStage.minLevels - safeCount),
    progressPercent,
  };
}

/**
 * Derives authentic chronological Evolution History from trusted `world_progress` rows.
 */
export function buildEvolutionHistory(
  progressRows: { world_slug: string; level_number: number; completed_at: string }[],
  accountCreatedAt?: string | null
): EvolutionHistoryEntry[] {
  const sorted = [...progressRows].sort(
    (a, b) =>
      new Date(a.completed_at).getTime() - new Date(b.completed_at).getTime()
  );

  const unlocked: EvolutionHistoryEntry[] = [];

  for (const stage of EVOLUTION_STAGES) {
    if (stage.minLevels === 0) {
      unlocked.push({
        stage,
        unlockedAt: accountCreatedAt ?? null,
        unlockedVia: "Account Created",
      });
      continue;
    }

    const milestoneRow = sorted[stage.minLevels - 1];
    if (milestoneRow) {
      unlocked.push({
        stage,
        unlockedAt: milestoneRow.completed_at,
        unlockedVia: `${milestoneRow.world_slug.toUpperCase()} Level ${milestoneRow.level_number} (#${stage.minLevels} Clear)`,
      });
    }
  }

  return unlocked;
}
