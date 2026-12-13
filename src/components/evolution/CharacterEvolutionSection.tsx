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
      className="card-surface mt-6 rounded-3xl border border-white/12 p-6 sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Zap className="h-3.5 w-3.5 text-amber-300" />
            Character Evolution
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
            {hero.name} • Stage {evoProgress.currentStage.stageNumber}:{" "}
            <span className="text-cyan-300">{evoProgress.currentStage.title}</span>
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Characters evolve visually as you clear coding levels across any world — no coins required.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 px-4 py-3 text-left sm:text-right">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Overall Progress
          </p>
          <p className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-cyan-300">
            {evoProgress.completedLevels} Levels Cleared
          </p>
        </div>
      </div>

      {/* Main Split: Inspected Character Form + Progress Bar + 5-Stage Previews */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Character Preview Card */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5 text-center lg:col-span-4">
          <div className="relative">
            <GamingAvatar
              avatarId={hero.id}
              evolutionStage={inspectedStage.id}
              size="xl"
              className={inspectedUnlocked ? "" : "opacity-75 grayscale-[35%]"}
            />
            {!inspectedUnlocked && (
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full border border-amber-400/45 bg-[#090d22] px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200 whitespace-nowrap">
                <Lock className="h-2.5 w-2.5" />
                Requires {inspectedStage.minLevels} Lvls
              </span>
            )}
          </div>

          <span
            className={`mt-5 inline-flex items-center gap-1 rounded-full border px-3 py-0.5 font-mono text-[11px] font-bold uppercase ${inspectedStage.badgeCls}`}
          >
            {inspectedStage.stageNumber === 5 && (
              <Crown className="h-3 w-3 text-amber-300" />
            )}
            Stage {inspectedStage.stageNumber}: {inspectedStage.title}
          </span>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
            {inspectedStage.appearanceSummary}
          </p>

          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {inspectedStage.perks.map((perk) => (
              <span
                key={perk}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-cyan-200"
              >
                {perk}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Milestone Progress Bar + All 5 Evolution Forms */}
        <div className="flex flex-col justify-between space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-semibold text-slate-200">
                {evoProgress.nextStage ? (
                  <>
                    Next Evolution:{" "}
                    <span className="text-purple-300">
                      {evoProgress.nextStage.title} ({evoProgress.nextStage.minLevels} Levels)
                    </span>
                  </>
                ) : (
                  <span className="text-amber-300">
                    Max Evolution Reached: Legendary Hero!
                  </span>
                )}
              </span>

              <span className="font-mono font-bold text-cyan-300">
                {evoProgress.nextStage
                  ? `${evoProgress.levelsToNext} levels remaining (${evoProgress.progressPercent}%)`
                  : "100% Evolved"}
              </span>
            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-amber-400 transition-all duration-500"
                style={{
                  width: `${Math.max(evoProgress.completedLevels > 0 ? 6 : 0, evoProgress.progressPercent)}%`,
                }}
              />
            </div>
          </div>

          {/* Interactive 5-Stage Evolution Strip (Unlocked + Locked Previews) */}
          <div>
            <p className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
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
                    className={`relative flex cursor-pointer flex-col items-center rounded-2xl border p-3 text-center transition-all ${
                      selected
                        ? "border-cyan-400 bg-cyan-500/15 shadow-[0_0_20px_-6px_rgba(34,211,238,0.65)]"
                        : unlocked
                          ? "border-emerald-400/35 bg-emerald-500/8 hover:border-cyan-400/50"
                          : "border-white/10 bg-[#050918]/80 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <GamingAvatar
                      avatarId={hero.id}
                      evolutionStage={stage.id}
                      size="sm"
                      className={unlocked ? "" : "opacity-65 grayscale-[40%]"}
                    />
                    <span className="mt-2 font-mono text-xs font-bold text-white">
                      {stage.title}
                    </span>
                    <span className="mt-0.5 font-mono text-[10px] text-slate-400">
                      {stage.minLevels === 0 ? "Start" : `${stage.minLevels} Lvls`}
                    </span>

                    <span className="mt-1.5 inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase">
                      {isCurrent ? (
                        <span className="text-cyan-300">Current</span>
                      ) : unlocked ? (
                        <span className="inline-flex items-center gap-0.5 text-emerald-300">
                          <CheckCircle2 className="h-2.5 w-2.5" /> Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-amber-200/85">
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
      <div className="mt-6 border-t border-white/10 pt-5">
        <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-purple-300" />
          Evolution History
        </h3>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((entry) => (
            <div
              key={entry.stage.id}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#060b1d]/85 px-3.5 py-2.5 text-xs"
            >
              <div>
                <span className="font-mono font-bold text-white">
                  Stage {entry.stage.stageNumber}: {entry.stage.title}
                </span>
                <p className="mt-0.5 font-mono text-[10px] text-cyan-300">
                  {entry.unlockedVia}
                </p>
              </div>
              {entry.unlockedAt && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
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
