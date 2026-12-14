"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Coins, Sparkles } from "lucide-react";
import Link from "next/link";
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
 * Displays the authenticated learner's live XP and Coin counters inside AppHeader.
 * Initializes strictly from server-fetched DB values and updates cleanly when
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
    <Link
      href="/dashboard"
      title="View Learner Profile & Dashboard"
      className="hidden items-center gap-2 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] py-1 pl-1.5 pr-3 transition-colors hover:border-[var(--cv-rose)] sm:flex"
    >
      <GamingAvatar
        avatarId={avatar}
        completedLevels={completedLevels}
        size="sm"
        className="h-7 w-7"
      />
      <span className="text-xs font-medium text-[var(--cv-text)]">
        @{username || "learner"}
      </span>
      <span className="text-[var(--cv-border-strong)]">|</span>
      <motion.span
        animate={
          pulseXp && !prefersReduced
            ? { scale: [1, 1.12, 1] }
            : { scale: 1 }
        }
        transition={{ duration: 0.35 }}
        className={`inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors ${
          pulseXp
            ? "bg-[var(--cv-rose)] text-white"
            : "text-[var(--cv-rose)]"
        }`}
      >
        <Sparkles className="h-3 w-3" />
        {xp} XP
      </motion.span>
      <motion.span
        animate={
          pulseCoins && !prefersReduced
            ? { scale: [1, 1.12, 1], y: [0, -1, 0] }
            : { scale: 1, y: 0 }
        }
        transition={{ duration: 0.35 }}
        className={`inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors ${
          pulseCoins
            ? "bg-[var(--cv-sage)] text-white"
            : "text-[var(--cv-sage)]"
        }`}
      >
        <Coins className="h-3 w-3" />
        {coins}
      </motion.span>
    </Link>
  );
}
