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
    badgeCls: "border-slate-400/40 bg-slate-500/15 text-slate-200",
    accentHex: "#94A3B8",
  },
  {
    id: "skilled",
    stageNumber: 2,
    title: "Skilled",
    minLevels: 10,
    appearanceSummary:
      "Tactical shoulder trim, glowing comms visor flare, and upgraded outfit accents.",
    perks: ["Tactical Shoulder Trim", "Glowing Cyber Crest", "Holo Collar"],
    badgeCls: "border-cyan-400/45 bg-cyan-500/15 text-cyan-200",
    accentHex: "#22D3EE",
  },
  {
    id: "elite",
    stageNumber: 3,
    title: "Elite",
    minLevels: 25,
    appearanceSummary:
      "Sculpted energy armor pauldrons, luminous chest reactor, and rune details.",
    perks: ["Circuit Armor Pauldrons", "Luminous Chest Core", "Rune Sigils"],
    badgeCls: "border-indigo-400/55 bg-indigo-500/20 text-indigo-200",
    accentHex: "#818CF8",
  },
  {
    id: "master",
    stageNumber: 4,
    title: "Master",
    minLevels: 50,
    appearanceSummary:
      "Orbiting holographic aura rings, radiant crest flares, and energy wisps.",
    perks: ["Orbiting Aura Halo", "Radiant Visor Surge", "Arcane Energy Wisps"],
    badgeCls: "border-purple-400/60 bg-purple-500/20 text-purple-200",
    accentHex: "#A855F7",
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
    badgeCls: "border-amber-300/75 bg-amber-500/20 text-amber-200",
    accentHex: "#FBBF24",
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
