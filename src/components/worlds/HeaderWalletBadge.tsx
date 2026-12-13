"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Coins, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { GamingAvatar } from "@/components/ui/GamingAvatar";

export const REWARD_WALLET_SYNC_EVENT = "codeverse:reward-confirmed";

export interface RewardWalletSyncDetail {
  totalXp?: number;
  totalCoins?: number;
  totalCompletedLevels?: number;
}

interface HeaderWalletBadgeProps {
  username: string | null;
  avatar: string;
  initialXp: number;
  initialCoins: number;
  initialCompletedLevels?: number;
}

/**
 * Displays the authenticated hero's live XP and Coin counters inside AppHeader.
 * Initializes strictly from server-fetched DB values and updates smoothly when
 * a server-confirmed reward event fires.
 */
export function HeaderWalletBadge({
  username,
  avatar,
  initialXp,
  initialCoins,
  initialCompletedLevels = 0,
}: HeaderWalletBadgeProps) {
  const prefersReduced = useReducedMotion();
  const [liveTotals, setLiveTotals] = useState<{
    xp?: number;
    coins?: number;
    completedLevels?: number;
  } | null>(null);
  const [pulseXp, setPulseXp] = useState(false);
  const [pulseCoins, setPulseCoins] = useState(false);

  const xp = liveTotals?.xp ?? initialXp;
  const coins = liveTotals?.coins ?? initialCoins;
  const completedLevels = liveTotals?.completedLevels ?? initialCompletedLevels;

  useEffect(() => {
    let xpTimer: number | undefined;
    let coinTimer: number | undefined;

    const handleRewardEvent = (evt: Event) => {
      const detail = (evt as CustomEvent<RewardWalletSyncDetail>).detail;
      if (!detail) return;

      setLiveTotals((prev) => ({
        xp: typeof detail.totalXp === "number" ? detail.totalXp : prev?.xp,
        coins:
          typeof detail.totalCoins === "number"
            ? detail.totalCoins
            : prev?.coins,
        completedLevels:
          typeof detail.totalCompletedLevels === "number"
            ? detail.totalCompletedLevels
            : prev?.completedLevels,
      }));

      if (typeof detail.totalXp === "number") {
        setPulseXp(true);
        window.clearTimeout(xpTimer);
        xpTimer = window.setTimeout(() => setPulseXp(false), 800);
      }

      if (typeof detail.totalCoins === "number") {
        setPulseCoins(true);
        window.clearTimeout(coinTimer);
        coinTimer = window.setTimeout(() => setPulseCoins(false), 800);
      }
    };

    window.addEventListener(REWARD_WALLET_SYNC_EVENT, handleRewardEvent);
    return () => {
      window.removeEventListener(REWARD_WALLET_SYNC_EVENT, handleRewardEvent);
      window.clearTimeout(xpTimer);
      window.clearTimeout(coinTimer);
    };
  }, []);

  return (
    <div className="hidden items-center gap-2.5 rounded-xl border border-white/10 bg-[#0b1128]/90 px-3 py-1.5 sm:flex">
      <GamingAvatar
        avatarId={avatar}
        completedLevels={completedLevels}
        size="sm"
        className="h-7 w-7"
      />
      <span className="font-mono text-xs font-semibold text-cyan-200">
        @{username || "hero"}
      </span>
      <span className="text-white/15">|</span>
      <motion.span
        animate={
          pulseXp && !prefersReduced
            ? { scale: [1, 1.18, 1] }
            : { scale: 1 }
        }
        transition={{ duration: 0.45 }}
        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-xs transition-colors ${
          pulseXp
            ? "bg-purple-500/25 text-purple-200 shadow-[0_0_14px_rgba(168,85,247,0.6)]"
            : "text-slate-200"
        }`}
      >
        <Sparkles className="h-3 w-3 text-purple-300" />
        {xp} XP
      </motion.span>
      <motion.span
        animate={
          pulseCoins && !prefersReduced
            ? { scale: [1, 1.18, 1], y: [0, -3, 0] }
            : { scale: 1, y: 0 }
        }
        transition={{ duration: 0.45 }}
        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-xs transition-colors ${
          pulseCoins
            ? "bg-amber-500/25 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.6)]"
            : "text-amber-200"
        }`}
      >
        <Coins className="h-3 w-3 text-amber-300" />
        {coins}
      </motion.span>
    </div>
  );
}
