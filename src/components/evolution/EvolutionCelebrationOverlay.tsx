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
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#252525]/60 px-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: prefersReduced ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: prefersReduced ? 1 : 0.98 }}
            className="relative w-full max-w-lg overflow-hidden border border-[var(--cv-border)] bg-[var(--cv-surface)] p-7 text-center sm:p-9"
          >
            <span className="inline-flex items-center gap-2 border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cv-rose)]">
              <Zap className="h-3.5 w-3.5 text-amber-600" />
              Character Evolution Unlocked
            </span>

            {/* Center Character Transformation Stage */}
            <div className="relative mt-6 flex min-h-[168px] items-center justify-center border border-[var(--cv-border)] bg-[var(--cv-ivory)] py-4">
              {phase === "transforming" && !prefersReduced && (
                <>
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0.95 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    transition={{ duration: 0.75, ease: "easeOut" }}
                    className="pointer-events-none absolute h-32 w-32 rounded-full border-2 border-[var(--cv-rose)]"
                  />
                  <motion.div
                    initial={{ rotate: 0, scale: 0.7, opacity: 0.5 }}
                    animate={{ rotate: 180, scale: 1.4, opacity: 0.08 }}
                    transition={{ duration: 0.75, ease: "easeInOut" }}
                    className="pointer-events-none absolute h-36 w-36 rounded-full bg-[var(--cv-rose-soft)]"
                  />
                </>
              )}

              {phase !== "evolved" ? (
                <motion.div
                  animate={
                    phase === "transforming" && !prefersReduced
                      ? { scale: [1, 1.16, 0.8], rotate: [0, 6, -6] }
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
                      : { scale: 0.6, opacity: 0, rotate: -8 }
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
                <h2 className="font-serif text-2xl font-normal text-[var(--cv-text)]">
                  {phase === "before"
                    ? `${hero.name} (${prevMeta.title})`
                    : "Advancing Character Form..."}
                </h2>
                <p className="font-mono text-xs text-[var(--cv-rose)]">
                  {completedLevelsCount} Learning Levels Cleared — Evolving to Stage{" "}
                  {nextMeta.stageNumber}
                </p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: prefersReduced ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 space-y-4"
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 border border-amber-300 bg-amber-50 px-3 py-0.5 font-mono text-xs font-semibold uppercase text-amber-800">
                    <Crown className="h-3.5 w-3.5 text-amber-700" />
                    Stage {nextMeta.stageNumber} / 5 Achieved
                  </div>
                  <h2 className="mt-2 font-serif text-3xl font-normal text-[var(--cv-sage)]">
                    {nextMeta.title} {hero.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--cv-muted)]">
                    {nextMeta.appearanceSummary}
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {nextMeta.perks.map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1 border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--cv-text)]"
                    >
                      <Sparkles className="h-3 w-3 text-[var(--cv-rose)]" />
                      {perk}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onContinue}
                  className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-7 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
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
