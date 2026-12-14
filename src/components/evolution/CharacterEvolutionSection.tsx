"use client";

import { CheckCircle2, Clock, Crown, Lock, Sparkles, Zap } from "lucide-react";
import { useState } from "react";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import { resolveCharacterAvatar } from "@/data/avatars";
import {
  EVOLUTION_STAGES,
  buildEvolutionHistory,
  computeEvolutionProgress,
  type EvolutionStageId,
} from "@/data/evolution";
import type { CompletedLevelRowSummary } from "@/lib/supabase/auth-helpers";

interface CharacterEvolutionSectionProps {
  avatarId: string;
  completedLevelsCount: number;
  progressRows: CompletedLevelRowSummary[];
  accountCreatedAt?: string | null;
}

export function CharacterEvolutionSection({
  avatarId,
  completedLevelsCount,
  progressRows,
  accountCreatedAt,
}: CharacterEvolutionSectionProps) {
  const hero = resolveCharacterAvatar(avatarId);
  const evoProgress = computeEvolutionProgress(completedLevelsCount);
  const history = buildEvolutionHistory(progressRows, accountCreatedAt);

  const [inspectedStageId, setInspectedStageId] = useState<EvolutionStageId>(
    evoProgress.currentStage.id
  );
  const inspectedStage =
    EVOLUTION_STAGES.find((s) => s.id === inspectedStageId) ??
    evoProgress.currentStage;
  const inspectedUnlocked =
    completedLevelsCount >= inspectedStage.minLevels;

  return (
    <section
      aria-label="Character Evolution Progression"
      className="mt-6 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--cv-border)] pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--cv-rose)]">
            <Zap className="h-3.5 w-3.5" />
            Character Evolution
          </span>
          <h2 className="mt-1.5 font-serif text-2xl font-normal text-[var(--cv-text)]">
            {hero.name} • Stage {evoProgress.currentStage.stageNumber}:{" "}
            <span className="text-[var(--cv-rose)]">{evoProgress.currentStage.title}</span>
          </h2>
          <p className="mt-1 text-xs text-[var(--cv-muted)]">
            Characters evolve visually as you complete learning levels across any world — earned strictly through study progress.
          </p>
        </div>

        <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-4 py-3 text-left sm:text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
            Overall Progress
          </p>
          <p className="mt-0.5 font-serif text-xl font-normal text-[var(--cv-sage)]">
            {evoProgress.completedLevels} Levels Cleared
          </p>
        </div>
      </div>

      {/* Main Split: Inspected Character Form + Progress Bar + 5-Stage Previews */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Character Preview Card */}
        <div className="flex flex-col items-center justify-center border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5 text-center lg:col-span-4">
          <div className="relative">
            <GamingAvatar
              avatarId={hero.id}
              evolutionStage={inspectedStage.id}
              size="xl"
              className={inspectedUnlocked ? "" : "opacity-75 grayscale-[35%]"}
            />
            {!inspectedUnlocked && (
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 whitespace-nowrap border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                <Lock className="h-2.5 w-2.5" />
                Requires {inspectedStage.minLevels} Lvls
              </span>
            )}
          </div>

          <span
            className={`mt-5 inline-flex items-center gap-1 border px-3 py-0.5 font-mono text-[11px] font-semibold uppercase ${inspectedStage.badgeCls}`}
          >
            {inspectedStage.stageNumber === 5 && (
              <Crown className="h-3 w-3 text-amber-700" />
            )}
            Stage {inspectedStage.stageNumber}: {inspectedStage.title}
          </span>

          <p className="mt-2.5 text-xs leading-relaxed text-[var(--cv-muted)]">
            {inspectedStage.appearanceSummary}
          </p>

          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {inspectedStage.perks.map((perk) => (
              <span
                key={perk}
                className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--cv-text)]"
              >
                {perk}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Milestone Progress Bar + All 5 Evolution Forms */}
        <div className="flex flex-col justify-between space-y-5 lg:col-span-8">
          <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-semibold text-[var(--cv-text)]">
                {evoProgress.nextStage ? (
                  <>
                    Next Evolution:{" "}
                    <span className="text-[var(--cv-rose)]">
                      {evoProgress.nextStage.title} ({evoProgress.nextStage.minLevels} Levels)
                    </span>
                  </>
                ) : (
                  <span className="text-amber-700">
                    Max Evolution Reached: Legendary Hero!
                  </span>
                )}
              </span>

              <span className="font-mono font-semibold text-[var(--cv-sage)]">
                {evoProgress.nextStage
                  ? `${evoProgress.levelsToNext} levels remaining (${evoProgress.progressPercent}%)`
                  : "100% Evolved"}
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden bg-[var(--cv-border)]">
              <div
                className="h-full bg-[var(--cv-sage)] transition-all duration-500"
                style={{
                  width: `${Math.max(evoProgress.completedLevels > 0 ? 6 : 0, evoProgress.progressPercent)}%`,
                }}
              />
            </div>
          </div>

          {/* Interactive 5-Stage Evolution Strip */}
          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
              Evolution Stages (Click to Preview Appearance)
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {EVOLUTION_STAGES.map((stage) => {
                const unlocked = completedLevelsCount >= stage.minLevels;
                const selected = inspectedStage.id === stage.id;
                const isCurrent = evoProgress.currentStage.id === stage.id;

                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setInspectedStageId(stage.id)}
                    className={`relative flex cursor-pointer flex-col items-center border p-3 text-center transition-colors ${
                      selected
                        ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)]"
                        : unlocked
                          ? "border-emerald-200 bg-emerald-50/70 hover:border-[var(--cv-rose)]"
                          : "border-[var(--cv-border)] bg-[var(--cv-ivory)] opacity-80 hover:opacity-100"
                    }`}
                  >
                    <GamingAvatar
                      avatarId={hero.id}
                      evolutionStage={stage.id}
                      size="sm"
                      className={unlocked ? "" : "opacity-65 grayscale-[40%]"}
                    />
                    <span className="mt-2 font-mono text-xs font-semibold text-[var(--cv-text)]">
                      {stage.title}
                    </span>
                    <span className="mt-0.5 font-mono text-[10px] text-[var(--cv-muted)]">
                      {stage.minLevels === 0 ? "Start" : `${stage.minLevels} Lvls`}
                    </span>

                    <span className="mt-1.5 inline-flex items-center gap-1 font-mono text-[9px] font-semibold uppercase">
                      {isCurrent ? (
                        <span className="text-[var(--cv-rose)]">Current</span>
                      ) : unlocked ? (
                        <span className="inline-flex items-center gap-0.5 text-emerald-700">
                          <CheckCircle2 className="h-2.5 w-2.5" /> Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-amber-700">
                          <Lock className="h-2.5 w-2.5" /> Locked
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Evolution History Log */}
      <div className="mt-6 border-t border-[var(--cv-border)] pt-5">
        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
          Evolution History
        </h3>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((entry) => (
            <div
              key={entry.stage.id}
              className="flex items-center justify-between border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3.5 py-2.5 text-xs"
            >
              <div>
                <span className="font-mono font-semibold text-[var(--cv-text)]">
                  Stage {entry.stage.stageNumber}: {entry.stage.title}
                </span>
                <p className="mt-0.5 font-mono text-[10px] text-[var(--cv-rose)]">
                  {entry.unlockedVia}
                </p>
              </div>
              {entry.unlockedAt && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--cv-muted)]">
                  <Clock className="h-3 w-3" />
                  {new Date(entry.unlockedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
