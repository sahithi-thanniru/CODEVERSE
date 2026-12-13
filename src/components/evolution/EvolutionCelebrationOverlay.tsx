"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Crown, Sparkles, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import { resolveCharacterAvatar } from "@/data/avatars";
import {
  getEvolutionStageById,
  type EvolutionStageId,
} from "@/data/evolution";
import { playPerfectClearChord, playXpCollectSound } from "@/lib/audio/reward-sound";

interface EvolutionCelebrationOverlayProps {
  visible: boolean;
  avatarId: string;
  previousStageId: EvolutionStageId;
  newStageId: EvolutionStageId;
  completedLevelsCount: number;
  onContinue: () => void;
}

export function EvolutionCelebrationOverlay({
  visible,
  avatarId,
  previousStageId,
  newStageId,
  completedLevelsCount,
  onContinue,
}: EvolutionCelebrationOverlayProps) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<"before" | "transforming" | "evolved">(
    "before"
  );
  const soundPlayedRef = useRef(false);

  const hero = resolveCharacterAvatar(avatarId);
  const prevMeta = getEvolutionStageById(previousStageId);
  const nextMeta = getEvolutionStageById(newStageId);

  useEffect(() => {
    if (!visible) return;

    if (prefersReduced) {
      const t = window.setTimeout(() => {
        setPhase("evolved");
        if (!soundPlayedRef.current) {
          soundPlayedRef.current = true;
          playPerfectClearChord();
        }
      }, 0);
      return () => window.clearTimeout(t);
    }

    if (!soundPlayedRef.current) {
      soundPlayedRef.current = true;
      playXpCollectSound();
    }

    const t1 = window.setTimeout(() => {
      setPhase("transforming");
    }, 950);

    const t2 = window.setTimeout(() => {
      setPhase("evolved");
      playPerfectClearChord();
    }, 1750);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible, prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Character Evolution Milestone Celebration"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#030613]/88 px-4 backdrop-blur-lg"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(168,85,247,0.28),transparent_45%),radial-gradient(circle_at_50%_55%,rgba(251,191,36,0.2),transparent_60%)]"
          />

          <motion.div
            initial={{ opacity: 0, scale: prefersReduced ? 1 : 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: prefersReduced ? 1 : 0.95 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-purple-400/50 bg-[#080d24]/95 p-7 text-center shadow-[0_0_90px_-14px_rgba(168,85,247,0.75)] sm:p-9"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/45 bg-purple-500/20 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-[0.2em] text-purple-200">
              <Zap className="h-3.5 w-3.5 text-amber-300" />
              Character Evolution Unlocked
            </span>

            {/* Center Character Transformation Stage */}
            <div className="relative mt-6 flex min-h-[168px] items-center justify-center">
              {phase === "transforming" && !prefersReduced && (
                <>
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0.95 }}
                    animate={{ scale: 2.3, opacity: 0 }}
                    transition={{ duration: 0.75, ease: "easeOut" }}
                    className="pointer-events-none absolute h-32 w-32 rounded-full border-2 border-cyan-300 shadow-[0_0_60px_rgba(34,211,238,0.9)]"
                  />
                  <motion.div
                    initial={{ rotate: 0, scale: 0.7, opacity: 0.9 }}
                    animate={{ rotate: 180, scale: 1.5, opacity: 0.15 }}
                    transition={{ duration: 0.75, ease: "easeInOut" }}
                    className="pointer-events-none absolute h-36 w-36 rounded-full bg-gradient-to-tr from-purple-500/50 via-cyan-400/40 to-amber-300/50 blur-lg"
                  />
                </>
              )}

              {phase !== "evolved" ? (
                <motion.div
                  animate={
                    phase === "transforming" && !prefersReduced
                      ? { scale: [1, 1.18, 0.75], rotate: [0, 8, -8] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.7 }}
                >
                  <GamingAvatar
                    avatarId={hero.id}
                    evolutionStage={prevMeta.id}
                    size="xl"
                  />
                </motion.div>
              ) : (
                <motion.div
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { scale: 0.55, opacity: 0, rotate: -10 }
                  }
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 210, damping: 14 }
                  }
                  className="relative"
                >
                  <GamingAvatar
                    avatarId={hero.id}
                    evolutionStage={nextMeta.id}
                    size="xl"
                  />
                </motion.div>
              )}
            </div>

            {phase !== "evolved" ? (
              <div className="mt-4 space-y-2">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                  {phase === "before"
                    ? `${hero.name} (${prevMeta.title})`
                    : "Channeling Mastery Aura..."}
                </h2>
                <p className="font-mono text-xs text-cyan-300">
                  {completedLevelsCount} Learning Levels Cleared — Evolving to Stage{" "}
                  {nextMeta.stageNumber}
                </p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: prefersReduced ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 space-y-4"
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-500/15 px-3 py-0.5 font-mono text-xs font-bold uppercase text-amber-200">
                    <Crown className="h-3.5 w-3.5 text-amber-300" />
                    Stage {nextMeta.stageNumber} / 5 Achieved
                  </div>
                  <h2 className="mt-2 bg-gradient-to-r from-cyan-200 via-purple-200 to-amber-200 bg-clip-text font-[family-name:var(--font-space-grotesk)] text-3xl font-extrabold uppercase tracking-wide text-transparent">
                    {nextMeta.title} {hero.name}!
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300">
                    {nextMeta.appearanceSummary}
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {nextMeta.perks.map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/35 bg-cyan-500/12 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-200"
                    >
                      <Sparkles className="h-3 w-3 text-amber-300" />
                      {perk}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onContinue}
                  className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-300/45 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-7 py-3 text-sm font-bold text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.65)] transition-all hover:brightness-110"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
