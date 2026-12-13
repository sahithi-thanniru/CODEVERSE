"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Coins, Sparkles, Star, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  REWARD_WALLET_SYNC_EVENT,
  type RewardWalletSyncDetail,
} from "@/components/worlds/HeaderWalletBadge";
import {
  getRewardSoundEnabled,
  playCoinCollectSound,
  playPerfectClearChord,
  playStarChime,
  playXpCollectSound,
  setRewardSoundEnabled,
  subscribeSoundPreference,
} from "@/lib/audio/reward-sound";

interface StarRewardOverlayProps {
  visible: boolean;
  starsEarned: number;
  xpEarned: number;
  coinsEarned: number;
  newTotalXp: number;
  newTotalCoins: number;
  onComplete: () => void;
}

type CelebrationPhase =
  | "stars_intro"
  | "stars_tray"
  | "xp_collect"
  | "coin_collect"
  | "summary";

const SPARKLE_PARTICLES = [
  { x: -78, y: -58, delay: 0.04, size: 7, color: "bg-amber-300" },
  { x: 76, y: -62, delay: 0.08, size: 6, color: "bg-cyan-300" },
  { x: -92, y: 12, delay: 0.11, size: 5, color: "bg-yellow-200" },
  { x: 90, y: 18, delay: 0.14, size: 7, color: "bg-amber-400" },
  { x: -58, y: 74, delay: 0.17, size: 6, color: "bg-cyan-200" },
  { x: 64, y: 70, delay: 0.2, size: 6, color: "bg-yellow-300" },
  { x: 0, y: -88, delay: 0.09, size: 8, color: "bg-amber-200" },
  { x: 0, y: 84, delay: 0.16, size: 5, color: "bg-cyan-300" },
];

const XP_ORBS = [
  { xStart: -22, yStart: 12, xEnd: -96, yEnd: -158, delay: 0.02 },
  { xStart: 14, yStart: 6, xEnd: -88, yEnd: -154, delay: 0.09 },
  { xStart: -10, yStart: -6, xEnd: -104, yEnd: -162, delay: 0.16 },
  { xStart: 22, yStart: 14, xEnd: -92, yEnd: -156, delay: 0.23 },
  { xStart: -4, yStart: 18, xEnd: -84, yEnd: -158, delay: 0.3 },
];

const COIN_BURST = [
  { xBurst: -42, yBurst: -14, xEnd: 94, yEnd: -158, delay: 0.02 },
  { xBurst: 38, yBurst: -18, xEnd: 86, yEnd: -156, delay: 0.09 },
  { xBurst: -28, yBurst: 22, xEnd: 98, yEnd: -162, delay: 0.16 },
  { xBurst: 46, yBurst: 16, xEnd: 90, yEnd: -154, delay: 0.22 },
  { xBurst: 0, yBurst: -26, xEnd: 82, yEnd: -158, delay: 0.28 },
  { xBurst: 12, yBurst: 24, xEnd: 96, yEnd: -160, delay: 0.34 },
];

function animateCountUp(
  from: number,
  to: number,
  durationMs: number,
  onTick: (value: number) => void
): () => void {
  let rafId = 0;
  const startTime = performance.now();

  const tick = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    const eased = 1 - Math.pow(1 - progress, 3);
    onTick(Math.round(from + (to - from) * eased));
    if (progress < 1) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  rafId = window.requestAnimationFrame(tick);
  return () => window.cancelAnimationFrame(rafId);
}

/**
 * Coordinated Reward Celebration Sequence triggered ONLY after server confirmation:
 * 1. Star Reward Animation ("STAR UNLOCKED!" -> sequential 3-star pop & "PERFECT LEVEL CLEAR!")
 * 2. XP Collection Animation (purple XP orbs fly into live counter + count-up + pulse)
 * 3. Coin Collection Animation (golden spinning coins burst & fly into coin counter + bounce + chime)
 * 4. Final Reward Summary -> hands off cleanly into the Victory Screen
 */
export function StarRewardOverlay({
  visible,
  starsEarned,
  xpEarned,
  coinsEarned,
  newTotalXp,
  newTotalCoins,
  onComplete,
}: StarRewardOverlayProps) {
  const prefersReduced = useReducedMotion();
  const startXp = Math.max(0, newTotalXp - xpEarned);
  const startCoins = Math.max(0, newTotalCoins - coinsEarned);

  const [phase, setPhase] = useState<CelebrationPhase>("stars_intro");
  const [litStars, setLitStars] = useState(0);
  const [showShine, setShowShine] = useState(false);
  const [showPerfectBanner, setShowPerfectBanner] = useState(false);

  const [displayXp, setDisplayXp] = useState(startXp);
  const [xpPulsing, setXpPulsing] = useState(false);

  const [displayCoins, setDisplayCoins] = useState(startCoins);
  const [coinsBouncing, setCoinsBouncing] = useState(false);

  const soundEnabled = useSyncExternalStore(
    subscribeSoundPreference,
    getRewardSoundEnabled,
    () => true
  );

  // Audio guard ensures StrictMode dev double-invocations never double-trigger chimes
  const playedCuesRef = useRef<Set<string>>(new Set());
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!visible) return;

    const targetStars = Math.min(3, Math.max(1, starsEarned));
    const timers: number[] = [];
    let stopXpRaf: (() => void) | undefined;
    let stopCoinRaf: (() => void) | undefined;

    const playCueOnce = (cue: string, fn: () => void) => {
      if (playedCuesRef.current.has(cue)) return;
      playedCuesRef.current.add(cue);
      fn();
    };

    const syncHeaderWallet = () => {
      const evt = new CustomEvent<RewardWalletSyncDetail>(
        REWARD_WALLET_SYNC_EVENT,
        {
          detail: { totalXp: newTotalXp, totalCoins: newTotalCoins },
        }
      );
      window.dispatchEvent(evt);
    };

    if (prefersReduced) {
      timers.push(
        window.setTimeout(() => {
          setPhase("summary");
          setLitStars(targetStars);
          setShowShine(true);
          setShowPerfectBanner(targetStars >= 3);
          setDisplayXp(newTotalXp);
          setDisplayCoins(newTotalCoins);
          syncHeaderWallet();
          playCueOnce("reduced_star", () => playStarChime(1));
        }, 0)
      );
      timers.push(
        window.setTimeout(() => {
          onCompleteRef.current();
        }, 2300)
      );
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    // 1. Star Reward Animation
    playCueOnce("star1", () => playStarChime(1));

    timers.push(
      window.setTimeout(() => {
        setPhase("stars_tray");
        setLitStars(1);
      }, 880),
      window.setTimeout(() => {
        setLitStars(Math.min(2, targetStars));
        if (targetStars >= 2) playCueOnce("star2", () => playStarChime(2));
      }, 1100),
      window.setTimeout(() => {
        setLitStars(targetStars);
        if (targetStars >= 3) playCueOnce("star3", () => playStarChime(3));
      }, 1320),
      window.setTimeout(() => {
        setShowShine(true);
        if (targetStars >= 3) {
          setShowPerfectBanner(true);
          playCueOnce("perfect", playPerfectClearChord);
        }
      }, 1560),

      // 2. XP Collection Animation (orbs fly -> counter smoothly counts up -> purple pulse)
      window.setTimeout(() => {
        setPhase("xp_collect");
        playCueOnce("xp", playXpCollectSound);
      }, 2150),
      window.setTimeout(() => {
        stopXpRaf = animateCountUp(startXp, newTotalXp, 680, setDisplayXp);
        setXpPulsing(true);
      }, 2420),
      window.setTimeout(() => {
        setXpPulsing(false);
        syncHeaderWallet();
      }, 3150),

      // 3. Coin Collection Animation (golden burst + spin -> fly to coin counter -> bounce)
      window.setTimeout(() => {
        setPhase("coin_collect");
        playCueOnce("coins", playCoinCollectSound);
      }, 3220),
      window.setTimeout(() => {
        stopCoinRaf = animateCountUp(
          startCoins,
          newTotalCoins,
          680,
          setDisplayCoins
        );
        setCoinsBouncing(true);
      }, 3500),
      window.setTimeout(() => {
        setCoinsBouncing(false);
        syncHeaderWallet();
      }, 4220),

      // 4. Brief final settled summary -> hand off into Victory Screen
      window.setTimeout(() => {
        setPhase("summary");
      }, 4320),
      window.setTimeout(() => {
        onCompleteRef.current();
      }, 5050)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      stopXpRaf?.();
      stopCoinRaf?.();
    };
  }, [
    visible,
    starsEarned,
    newTotalXp,
    newTotalCoins,
    startXp,
    startCoins,
    prefersReduced,
  ]);

  const handleSkip = () => {
    const evt = new CustomEvent<RewardWalletSyncDetail>(
      REWARD_WALLET_SYNC_EVENT,
      {
        detail: { totalXp: newTotalXp, totalCoins: newTotalCoins },
      }
    );
    window.dispatchEvent(evt);
    onComplete();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Level rewards unlocked celebration"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#040714]/82 px-3 backdrop-blur-md sm:px-4"
        >
          {/* Ambient radial glow backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(251,191,36,0.18),transparent_44%),radial-gradient(circle_at_30%_25%,rgba(168,85,247,0.18),transparent_52%),radial-gradient(circle_at_75%_70%,rgba(34,211,238,0.12),transparent_55%)]"
          />

          <motion.div
            initial={{ opacity: 0, scale: prefersReduced ? 1 : 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: prefersReduced ? 1 : 0.95 }}
            transition={{ duration: prefersReduced ? 0 : 0.3 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#080e24]/95 p-5 text-center shadow-[0_0_80px_-14px_rgba(168,85,247,0.55)] sm:p-7"
          >
            {/* Top Utility Bar */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setRewardSoundEnabled(!soundEnabled)}
                aria-label={soundEnabled ? "Mute reward chime" : "Enable reward chime"}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                )}
                <span>{soundEnabled ? "SFX On" : "Muted"}</span>
              </button>

              <button
                type="button"
                onClick={handleSkip}
                aria-label="Skip reward animation"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-amber-300/40 hover:text-amber-200"
              >
                <span>Skip</span>
                <X className="h-3 w-3" />
              </button>
            </div>

            {/* Live Destination Wallet Counters (XP Counter left, Coin Counter right) */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {/* Purple XP Counter Pill */}
              <motion.div
                animate={
                  xpPulsing && !prefersReduced
                    ? { scale: [1, 1.1, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.45, repeat: xpPulsing ? 1 : 0 }}
                className={`rounded-2xl border px-3 py-2 text-left transition-all ${
                  xpPulsing || phase === "xp_collect"
                    ? "border-purple-400/70 bg-purple-500/20 shadow-[0_0_24px_-4px_rgba(168,85,247,0.75)]"
                    : "border-purple-400/25 bg-[#060a1b]/90"
                }`}
              >
                <p className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-purple-300">
                  <Sparkles className="h-3 w-3" />
                  Total XP
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white sm:text-xl">
                  {displayXp}
                </p>
              </motion.div>

              {/* Golden Coin Counter Pill */}
              <motion.div
                animate={
                  coinsBouncing && !prefersReduced
                    ? { y: [0, -6, 0], scale: [1, 1.1, 1] }
                    : { y: 0, scale: 1 }
                }
                transition={{ duration: 0.45, repeat: coinsBouncing ? 1 : 0 }}
                className={`rounded-2xl border px-3 py-2 text-left transition-all ${
                  coinsBouncing || phase === "coin_collect"
                    ? "border-amber-300/75 bg-amber-500/20 shadow-[0_0_24px_-4px_rgba(251,191,36,0.75)]"
                    : "border-amber-400/25 bg-[#060a1b]/90"
                }`}
              >
                <p className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  <Coins className="h-3 w-3" />
                  Total Coins
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-amber-100 sm:text-xl">
                  {displayCoins}
                </p>
              </motion.div>
            </div>

            {/* Main Animated Stage Area */}
            <div className="relative mt-4 flex min-h-[245px] flex-col items-center justify-center py-2">
              {/* PHASE 1A: Center Flying Star */}
              {phase === "stars_intro" && (
                <>
                  {!prefersReduced && (
                    <>
                      <motion.div
                        initial={{ scale: 0.25, opacity: 0.9 }}
                        animate={{ scale: 2.05, opacity: 0 }}
                        transition={{ duration: 0.85, ease: "easeOut" }}
                        className="pointer-events-none absolute h-24 w-24 rounded-full border-2 border-amber-300/75 shadow-[0_0_40px_rgba(251,191,36,0.7)]"
                      />
                      {SPARKLE_PARTICLES.map((p, idx) => (
                        <motion.span
                          key={idx}
                          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                          animate={{
                            x: p.x,
                            y: p.y,
                            scale: [0, 1.25, 0],
                            opacity: [1, 1, 0],
                          }}
                          transition={{
                            duration: 0.78,
                            delay: p.delay,
                            ease: "easeOut",
                          }}
                          style={{ width: p.size, height: p.size }}
                          className={`pointer-events-none absolute rounded-full ${p.color} shadow-[0_0_12px_rgba(251,191,36,0.9)]`}
                        />
                      ))}
                    </>
                  )}

                  <motion.div
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { scale: 0.15, rotate: -26, opacity: 0 }
                    }
                    animate={
                      prefersReduced
                        ? { opacity: 1 }
                        : { scale: [0.15, 1.24, 0.95, 1], rotate: 0, opacity: 1 }
                    }
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { duration: 0.6, times: [0, 0.55, 0.8, 1], ease: "easeOut" }
                    }
                    className="relative flex h-24 w-24 items-center justify-center rounded-full border border-amber-300/55 bg-gradient-to-br from-amber-400/30 via-yellow-400/20 to-cyan-400/15 shadow-[0_0_50px_rgba(251,191,36,0.75)]"
                  >
                    <Star className="h-14 w-14 fill-amber-300 text-amber-200 drop-shadow-[0_0_18px_rgba(251,191,36,0.95)]" />
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, y: prefersReduced ? 0 : 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: prefersReduced ? 0 : 0.25, delay: 0.18 }}
                    className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl font-extrabold tracking-wide text-amber-200 drop-shadow-[0_0_16px_rgba(251,191,36,0.55)] sm:text-3xl"
                  >
                    STAR UNLOCKED!
                  </motion.h2>

                  <motion.span
                    initial={{ opacity: 0, scale: prefersReduced ? 1 : 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: prefersReduced ? 0 : 0.22, delay: 0.28 }}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/15 px-3.5 py-1 font-mono text-xs font-bold tracking-wider text-amber-200"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                    +1 STAR
                  </motion.span>
                </>
              )}

              {/* PHASES 1B -> 4: Three Stars + Flying XP Orbs + Bursting Gold Coins */}
              {phase !== "stars_intro" && (
                <>
                  {/* Persistent Three-Star Row */}
                  <div className="relative flex items-center justify-center gap-3 overflow-hidden rounded-2xl border border-amber-300/30 bg-[#050918]/90 px-5 py-3.5 sm:gap-4 sm:px-6">
                    {showShine && !prefersReduced && (
                      <motion.div
                        aria-hidden="true"
                        initial={{ x: "-130%" }}
                        animate={{ x: "180%" }}
                        transition={{ duration: 0.8, ease: "easeInOut" }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/35 to-transparent"
                      />
                    )}

                    {[1, 2, 3].map((slot) => {
                      const isLit = litStars >= slot;
                      const isMiddle = slot === 2;
                      return (
                        <motion.div
                          key={slot}
                          initial={false}
                          animate={
                            isLit
                              ? prefersReduced
                                ? { opacity: 1 }
                                : {
                                    scale: [0.65, 1.22, 1],
                                    rotate:
                                      slot === 1
                                        ? [-10, 0]
                                        : slot === 3
                                          ? [10, 0]
                                          : [0, 0],
                                    opacity: 1,
                                  }
                              : { scale: 0.88, opacity: 0.35 }
                          }
                          transition={{
                            duration: prefersReduced ? 0 : 0.32,
                            ease: "easeOut",
                          }}
                          className={`relative flex items-center justify-center rounded-2xl border p-2 ${
                            isMiddle ? "-translate-y-1" : ""
                          } ${
                            isLit
                              ? "border-amber-300/60 bg-amber-400/20 shadow-[0_0_26px_rgba(251,191,36,0.55)]"
                              : "border-white/10 bg-white/[0.03]"
                          }`}
                        >
                          <Star
                            className={`${
                              isMiddle
                                ? "h-11 w-11 sm:h-12 sm:w-12"
                                : "h-9 w-9 sm:h-10 sm:w-10"
                            } ${
                              isLit
                                ? "fill-amber-300 text-amber-200 drop-shadow-[0_0_10px_rgba(251,191,36,0.9)]"
                                : "text-slate-600"
                            }`}
                          />
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Center Headline / Floating Reward Indicators */}
                  <div className="relative mt-4 flex min-h-[110px] w-full flex-col items-center justify-center">
                    {showPerfectBanner && (
                      <h2 className="bg-gradient-to-r from-amber-200 via-yellow-300 to-cyan-200 bg-clip-text font-[family-name:var(--font-space-grotesk)] text-xl font-extrabold tracking-wide text-transparent sm:text-2xl">
                        PERFECT LEVEL CLEAR!
                      </h2>
                    )}

                    {/* Phase 2: Floating +XP & Purple Flying Orbs -> XP Counter */}
                    {phase === "xp_collect" && (
                      <div className="relative mt-3 flex flex-col items-center">
                        {!prefersReduced &&
                          XP_ORBS.map((orb, idx) => (
                            <motion.div
                              key={idx}
                              initial={{
                                x: orb.xStart,
                                y: orb.yStart,
                                scale: 0.5,
                                opacity: 0,
                              }}
                              animate={{
                                x: [orb.xStart, orb.xStart * 0.5, orb.xEnd],
                                y: [orb.yStart, orb.yStart - 34, orb.yEnd],
                                scale: [0.65, 1.15, 0.45],
                                opacity: [0, 1, 0],
                              }}
                              transition={{
                                duration: 0.72,
                                delay: orb.delay,
                                ease: "easeInOut",
                              }}
                              className="pointer-events-none absolute flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-400 via-purple-500 to-violet-600 shadow-[0_0_16px_rgba(168,85,247,0.95)]"
                            >
                              <Sparkles className="h-3 w-3 text-white" />
                            </motion.div>
                          ))}

                        <motion.div
                          initial={
                            prefersReduced
                              ? { opacity: 1 }
                              : { opacity: 0, y: 12, scale: 0.85 }
                          }
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: prefersReduced ? 0 : 0.28 }}
                          className="inline-flex items-center gap-2 rounded-2xl border border-purple-400/60 bg-purple-500/20 px-5 py-2 font-mono text-base font-extrabold text-purple-100 shadow-[0_0_32px_rgba(168,85,247,0.65)]"
                        >
                          <Sparkles className="h-4 w-4 text-purple-300" />+
                          {xpEarned} XP
                        </motion.div>
                      </div>
                    )}

                    {/* Phase 3: Floating +COINS & Bursting Spinning Coins -> Coin Counter */}
                    {phase === "coin_collect" && (
                      <div className="relative mt-3 flex flex-col items-center">
                        {!prefersReduced &&
                          COIN_BURST.map((coin, idx) => (
                            <motion.div
                              key={idx}
                              initial={{
                                x: 0,
                                y: 8,
                                scale: 0.4,
                                opacity: 0,
                                rotateY: 0,
                              }}
                              animate={{
                                x: [0, coin.xBurst, coin.xEnd],
                                y: [8, coin.yBurst, coin.yEnd],
                                scale: [0.55, 1.15, 0.5],
                                opacity: [0, 1, 0],
                                rotateY: [0, 360, 720],
                              }}
                              transition={{
                                duration: 0.78,
                                delay: coin.delay,
                                ease: "easeInOut",
                              }}
                              className="pointer-events-none absolute flex h-6 w-6 items-center justify-center rounded-full border border-amber-200/80 bg-gradient-to-br from-yellow-300 via-amber-400 to-amber-600 shadow-[0_0_16px_rgba(251,191,36,0.95)]"
                            >
                              <Coins className="h-3.5 w-3.5 text-amber-950" />
                            </motion.div>
                          ))}

                        <motion.div
                          initial={
                            prefersReduced
                              ? { opacity: 1 }
                              : { opacity: 0, y: 12, scale: 0.85 }
                          }
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: prefersReduced ? 0 : 0.28 }}
                          className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/65 bg-amber-500/20 px-5 py-2 font-mono text-base font-extrabold text-amber-100 shadow-[0_0_32px_rgba(251,191,36,0.65)]"
                        >
                          <Coins className="h-4 w-4 text-amber-300" />+
                          {coinsEarned} COINS
                        </motion.div>
                      </div>
                    )}

                    {/* Phase 4 / Summary pill row */}
                    {(phase === "summary" || phase === "stars_tray") && (
                      <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 font-mono text-xs">
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-3.5 py-1.5 font-bold text-purple-200">
                          <Sparkles className="h-3.5 w-3.5 text-purple-300" />+
                          {xpEarned} XP
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3.5 py-1.5 font-bold text-amber-200">
                          <Coins className="h-3.5 w-3.5 text-amber-300" />+
                          {coinsEarned} COINS
                        </span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface VictoryThreeStarBannerProps {
  starsAwarded: number;
  alreadyCompleted: boolean;
  guestMode?: boolean;
}

/**
 * Compact 3-star display rendered inside the existing victory screen above XP / Coins.
 * Never animates stars or displays "PERFECT LEVEL CLEAR!" on duplicate replays or guest previews.
 */
export function VictoryThreeStarBanner({
  starsAwarded,
  alreadyCompleted,
  guestMode,
}: VictoryThreeStarBannerProps) {
  const prefersReduced = useReducedMotion();
  const isFreshClear = !alreadyCompleted && !guestMode && starsAwarded > 0;
  const activeStars = isFreshClear ? Math.min(3, Math.max(0, starsAwarded)) : 0;

  return (
    <div className="mt-6 flex flex-col items-center">
      <div className="relative inline-flex items-center gap-3 overflow-hidden rounded-2xl border border-amber-400/30 bg-[#060b1e]/90 px-5 py-3">
        {isFreshClear && !prefersReduced && (
          <motion.div
            aria-hidden="true"
            initial={{ x: "-130%" }}
            animate={{ x: "180%" }}
            transition={{ duration: 0.9, delay: 0.25, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/25 to-transparent"
          />
        )}

        {[1, 2, 3].map((slot) => {
          const lit = isFreshClear ? activeStars >= slot : false;
          return (
            <Star
              key={slot}
              className={`${slot === 2 ? "h-8 w-8 -translate-y-0.5" : "h-7 w-7"} ${
                lit
                  ? "fill-amber-300 text-amber-200 drop-shadow-[0_0_10px_rgba(251,191,36,0.85)]"
                  : alreadyCompleted
                    ? "fill-amber-400/25 text-amber-300/45"
                    : "text-slate-600"
              }`}
            />
          );
        })}
      </div>

      {isFreshClear && activeStars >= 3 ? (
        <p className="mt-2 font-mono text-xs font-bold tracking-[0.18em] text-amber-200">
          PERFECT LEVEL CLEAR! • +{activeStars} STARS
        </p>
      ) : alreadyCompleted ? (
        <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
          Level Already Completed • No Duplicate Rewards Awarded
        </p>
      ) : null}
    </div>
  );
}
