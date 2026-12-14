"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
  Loader2,
  Medal,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { loadMoreLeaderboardAction } from "@/app/actions/leaderboard";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import type {
  LeaderboardEntry,
  MyLeaderboardRank,
} from "@/lib/supabase/leaderboard";

interface LeaderboardViewProps {
  initialEntries: LeaderboardEntry[];
  myRank: MyLeaderboardRank | null;
  totalPlayers: number;
  rpcReady: boolean;
  errorMessage: string | null;
  isAuthenticated: boolean;
}

const PODIUM_STYLES: Record<
  number,
  {
    border: string;
    glow: string;
    badgeBg: string;
    label: string;
    orderClass: string;
  }
> = {
  1: {
    border: "border-amber-300 bg-[var(--cv-surface)]",
    glow: "md:-translate-y-2",
    badgeBg: "border-amber-300 bg-amber-50 text-amber-800",
    label: "1st • Champion",
    orderClass: "order-1 md:order-2",
  },
  2: {
    border: "border-[var(--cv-sage-border)] bg-[var(--cv-surface)]",
    glow: "",
    badgeBg: "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]",
    label: "2nd • Vanguard",
    orderClass: "order-2 md:order-1",
  },
  3: {
    border: "border-[var(--cv-rose-border)] bg-[var(--cv-surface)]",
    glow: "",
    badgeBg: "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]",
    label: "3rd • Challenger",
    orderClass: "order-3",
  },
};

export function LeaderboardView({
  initialEntries,
  myRank,
  totalPlayers,
  rpcReady,
  errorMessage,
  isAuthenticated,
}: LeaderboardViewProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(initialEntries);
  const [loadError, setLoadError] = useState<string | null>(errorMessage);
  const [isPending, startTransition] = useTransition();

  const topThree = entries.slice(0, 3);
  const hasMore = entries.length < totalPlayers;
  const userVisibleInList = entries.some((entry) => entry.is_current_user);

  const handleLoadMore = () => {
    setLoadError(null);
    startTransition(async () => {
      const res = await loadMoreLeaderboardAction({
        offset: entries.length,
        limit: 10,
      });
      if (!res.ok) {
        setLoadError(res.error ?? "Unable to load additional rankings.");
        return;
      }
      setEntries((prev) => {
        const seen = new Set(prev.map((p) => p.rank));
        const next = res.entries.filter((p) => !seen.has(p.rank));
        return [...prev, ...next];
      });
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--cv-rose)]">
              <Trophy className="h-3.5 w-3.5 text-amber-700" />
              Global Arena Standings
            </span>
            <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-[var(--cv-text)] sm:text-4xl">
              CODEVERSE Global Leaderboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--cv-muted)]">
              Live verified player rankings powered by Supabase. Earn XP by
              clearing coding missions, Chapter Assessments, and Major Stage
              Boss battles.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-5 py-3 text-center">
              <p className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
                <Users className="h-3 w-3 text-[var(--cv-rose)]" />
                Ranked Learners
              </p>
              <p className="mt-1 font-serif text-2xl font-normal text-[var(--cv-text)]">
                {totalPlayers}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {!rpcReady && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">
              Leaderboard RPC migration not applied yet.
            </p>
            <p className="mt-1 text-xs text-amber-800">
              Run{" "}
              <code>supabase/migrations/004_leaderboard_and_curriculum_upgrade.sql</code>{" "}
              in your Supabase SQL Editor to activate live verified player
              rankings.
            </p>
          </div>
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Current User Rank Spotlight */}
      {isAuthenticated && myRank && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] p-5"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[var(--cv-rose-border)] bg-[var(--cv-surface)] font-mono text-base font-semibold text-[var(--cv-rose)]">
                #{myRank.rank}
              </div>
              <GamingAvatar
                avatarId={myRank.avatar}
                completedLevels={myRank.completed_levels}
                size="sm"
              />
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--cv-rose)]">
                  {userVisibleInList ? "Your Standing" : "Your Rank (Outside Current Page)"}
                </span>
                <p className="font-serif text-lg font-normal text-[var(--cv-text)]">
                  @{myRank.username}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:min-w-[300px]">
              <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2 text-center">
                <p className="font-mono text-[10px] uppercase text-[var(--cv-muted)]">XP</p>
                <p className="font-mono text-sm font-semibold text-[var(--cv-rose)]">{myRank.xp}</p>
              </div>
              <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2 text-center">
                <p className="font-mono text-[10px] uppercase text-[var(--cv-muted)]">Levels</p>
                <p className="font-mono text-sm font-semibold text-emerald-700">
                  {myRank.completed_levels}
                </p>
              </div>
              <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2 text-center">
                <p className="font-mono text-[10px] uppercase text-[var(--cv-muted)]">Streak</p>
                <p className="font-mono text-sm font-semibold text-amber-700">
                  {myRank.streak_days}d
                </p>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {!isAuthenticated && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[var(--cv-border)] bg-[var(--cv-surface)] px-5 py-3.5 text-xs text-[var(--cv-muted)]">
          <span>Sign in to claim quests and appear on the live global ladder.</span>
          <Link
            href="/login"
            className="rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-3.5 py-1.5 font-medium uppercase tracking-wider text-white hover:bg-[var(--cv-sage-hover)]"
          >
            Login to Compete
          </Link>
        </div>
      )}

      {/* Empty State */}
      {entries.length === 0 ? (
        <section className="mt-8 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-10 text-center">
          <Compass className="mx-auto h-10 w-10 text-[var(--cv-rose)]" />
          <h2 className="mt-4 font-serif text-2xl font-normal text-[var(--cv-text)]">
            No Ranked Players Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--cv-muted)]">
            Complete onboarding and finish your first Coding World mission to
            claim rank #1 on the leaderboard.
          </p>
          <Link
            href="/worlds"
            className="mt-6 inline-flex items-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[var(--cv-sage-hover)]"
          >
            Enter Coding Worlds
          </Link>
        </section>
      ) : (
        <>
          {/* Top 3 Championship Podium */}
          {topThree.length > 0 && (
            <section
              aria-label="Top Three Players Podium"
              className="mt-10 grid gap-5 md:grid-cols-3 md:items-end"
            >
              {topThree.map((player) => {
                const style = PODIUM_STYLES[player.rank] ?? PODIUM_STYLES[3];
                return (
                  <motion.article
                    key={player.rank}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: player.rank * 0.04 }}
                    className={`border p-6 text-center transition-colors ${style.border} ${style.glow} ${style.orderClass} ${
                      player.is_current_user ? "ring-2 ring-[var(--cv-rose)]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1 border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${style.badgeBg}`}
                      >
                        {player.rank === 1 ? (
                          <Crown className="h-3.5 w-3.5" />
                        ) : (
                          <Medal className="h-3.5 w-3.5" />
                        )}
                        {style.label}
                      </span>
                      {player.is_current_user && (
                        <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--cv-rose)]">
                          YOU
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex justify-center">
                      <GamingAvatar
                        avatarId={player.avatar}
                        completedLevels={player.completed_levels}
                        size="lg"
                      />
                    </div>

                    <h2 className="mt-4 font-serif text-xl font-normal text-[var(--cv-text)]">
                      @{player.username}
                    </h2>
                    <p className="mt-0.5 font-mono text-xs text-[var(--cv-muted)]">
                      Level {player.current_level}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-3 font-mono text-xs">
                      <div>
                        <p className="text-[10px] text-[var(--cv-muted)]">XP</p>
                        <p className="font-semibold text-[var(--cv-rose)]">{player.xp}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[var(--cv-muted)]">Cleared</p>
                        <p className="font-semibold text-emerald-700">
                          {player.completed_levels}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[var(--cv-muted)]">Streak</p>
                        <p className="font-semibold text-amber-700">
                          {player.streak_days}d
                        </p>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </section>
          )}

          {/* Full Ranked Ladder Table */}
          <section
            aria-label="Ranked Players List"
            className="mt-8 overflow-hidden border border-[var(--cv-border)] bg-[var(--cv-surface)]"
          >
            <div className="border-b border-[var(--cv-border)] px-6 py-4">
              <h2 className="font-serif text-lg font-normal text-[var(--cv-text)]">
                Leaderboard Rankings
              </h2>
            </div>

            <div className="divide-y divide-[var(--cv-border)]">
              {entries.map((player) => (
                <div
                  key={`${player.rank}-${player.username}`}
                  className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors sm:px-6 ${
                    player.is_current_user
                      ? "bg-[var(--cv-rose-soft)]"
                      : "hover:bg-[var(--cv-ivory)]/60"
                  }`}
                >
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center border font-mono text-xs font-semibold ${
                        player.rank === 1
                          ? "border-amber-300 bg-amber-50 text-amber-800"
                          : player.rank === 2
                            ? "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]"
                            : player.rank === 3
                              ? "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                              : "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)]"
                      }`}
                    >
                      #{player.rank}
                    </span>

                    <GamingAvatar
                      avatarId={player.avatar}
                      completedLevels={player.completed_levels}
                      size="sm"
                      className="h-10 w-10"
                    />

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-base font-normal text-[var(--cv-text)]">
                          @{player.username}
                        </span>
                        {player.is_current_user && (
                          <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--cv-rose)]">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-[var(--cv-muted)]">
                        Level {player.current_level} • {player.stars} Stars
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 font-mono text-xs sm:gap-6">
                    <div className="text-right">
                      <p className="text-[10px] uppercase text-[var(--cv-muted)]">Cleared</p>
                      <p className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {player.completed_levels}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] uppercase text-[var(--cv-muted)]">Streak</p>
                      <p className="inline-flex items-center gap-1 font-semibold text-amber-700">
                        <Flame className="h-3.5 w-3.5" />
                        {player.streak_days}d
                      </p>
                    </div>

                    <div className="min-w-[82px] border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3 py-1.5 text-right">
                      <p className="inline-flex items-center gap-1 font-semibold text-[var(--cv-rose)]">
                        <Sparkles className="h-3 w-3" />
                        {player.xp} XP
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="border-t border-[var(--cv-border)] p-5 text-center">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleLoadMore}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-5 py-2 font-mono text-xs font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)] disabled:opacity-50"
                >
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {isPending
                      ? "Loading Players..."
                      : `Load More Players (${entries.length}/${totalPlayers})`}
                  </span>
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
