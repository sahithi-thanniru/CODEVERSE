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
    border: "border-amber-300/60 bg-gradient-to-b from-[#1d1736]/95 to-[#090e26]/95",
    glow: "shadow-[0_0_48px_-12px_rgba(251,191,36,0.55)] md:-translate-y-3",
    badgeBg: "border-amber-300/60 bg-amber-400/20 text-amber-200",
    label: "1st • Champion",
    orderClass: "order-1 md:order-2",
  },
  2: {
    border: "border-cyan-300/45 bg-gradient-to-b from-[#11193a]/95 to-[#080d22]/95",
    glow: "shadow-[0_0_32px_-12px_rgba(34,211,238,0.45)]",
    badgeBg: "border-cyan-300/50 bg-cyan-400/15 text-cyan-200",
    label: "2nd • Vanguard",
    orderClass: "order-2 md:order-1",
  },
  3: {
    border: "border-purple-400/45 bg-gradient-to-b from-[#151234]/95 to-[#080d22]/95",
    glow: "shadow-[0_0_32px_-12px_rgba(168,85,247,0.45)]",
    badgeBg: "border-purple-300/50 bg-purple-400/15 text-purple-200",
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
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="card-surface relative overflow-hidden rounded-3xl border border-white/12 p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_85%_10%,rgba(251,191,36,0.14),transparent_60%),radial-gradient(ellipse_55%_50%_at_10%_90%,rgba(34,211,238,0.16),transparent_60%)]"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/12 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-amber-200">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              Global Arena Standings
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              CODEVERSE Global Leaderboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Live verified player rankings powered by Supabase. Earn XP by
              clearing coding missions, Chapter Assessments, and Major Stage
              Boss battles.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/85 px-5 py-3 text-center">
              <p className="flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <Users className="h-3 w-3 text-cyan-300" />
                Ranked Heroes
              </p>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                {totalPlayers}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {!rpcReady && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">
              Leaderboard RPC migration not applied yet.
            </p>
            <p className="mt-1 text-xs text-amber-100/85">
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
          className="mt-6 flex items-center gap-2 rounded-2xl border border-rose-400/40 bg-rose-500/12 p-4 text-xs text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Current User Rank Spotlight (highlighted especially if outside Top 10) */}
      {isAuthenticated && myRank && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-2xl border border-cyan-400/45 bg-gradient-to-r from-[#0b163a]/95 via-[#121438]/95 to-[#0b1936]/95 p-5 shadow-[0_0_32px_-12px_rgba(34,211,238,0.5)]"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/45 bg-cyan-400/15 font-mono text-base font-bold text-cyan-200">
                #{myRank.rank}
              </div>
              <GamingAvatar
                avatarId={myRank.avatar}
                completedLevels={myRank.completed_levels}
                size="sm"
              />
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  {userVisibleInList ? "Your Standing" : "Your Rank (Outside Current Page)"}
                </span>
                <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                  @{myRank.username}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:min-w-[300px]">
              <div className="rounded-xl border border-white/10 bg-[#050919]/80 px-3 py-2 text-center">
                <p className="font-mono text-[10px] uppercase text-slate-400">XP</p>
                <p className="font-mono text-sm font-bold text-cyan-300">{myRank.xp}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#050919]/80 px-3 py-2 text-center">
                <p className="font-mono text-[10px] uppercase text-slate-400">Levels</p>
                <p className="font-mono text-sm font-bold text-emerald-300">
                  {myRank.completed_levels}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#050919]/80 px-3 py-2 text-center">
                <p className="font-mono text-[10px] uppercase text-slate-400">Streak</p>
                <p className="font-mono text-sm font-bold text-amber-200">
                  {myRank.streak_days}d
                </p>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {!isAuthenticated && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080d22]/85 px-5 py-3.5 text-xs text-slate-300">
          <span>Sign in to claim quests and appear on the live global ladder.</span>
          <Link
            href="/login"
            className="rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            Login to Compete
          </Link>
        </div>
      )}

      {/* Empty State */}
      {entries.length === 0 ? (
        <section className="card-surface mt-8 rounded-3xl border border-white/10 p-10 text-center">
          <Compass className="mx-auto h-10 w-10 text-cyan-300" />
          <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
            No Ranked Players Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
            Complete onboarding and finish your first Coding World mission to
            claim rank #1 on the leaderboard.
          </p>
          <Link
            href="/worlds"
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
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
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: player.rank * 0.06 }}
                    className={`rounded-3xl border p-6 text-center transition-all ${style.border} ${style.glow} ${style.orderClass} ${
                      player.is_current_user ? "ring-2 ring-cyan-400/70" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${style.badgeBg}`}
                      >
                        {player.rank === 1 ? (
                          <Crown className="h-3.5 w-3.5" />
                        ) : (
                          <Medal className="h-3.5 w-3.5" />
                        )}
                        {style.label}
                      </span>
                      {player.is_current_user && (
                        <span className="rounded-full bg-cyan-400/20 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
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

                    <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                      @{player.username}
                    </h2>
                    <p className="mt-0.5 font-mono text-xs text-slate-400">
                      Hero Lv.{player.current_level}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#050816]/80 p-3 font-mono text-xs">
                      <div>
                        <p className="text-[10px] text-slate-400">XP</p>
                        <p className="font-bold text-cyan-300">{player.xp}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Cleared</p>
                        <p className="font-bold text-emerald-300">
                          {player.completed_levels}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Streak</p>
                        <p className="font-bold text-amber-200">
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
            className="card-surface mt-8 overflow-hidden rounded-3xl border border-white/12"
          >
            <div className="border-b border-white/10 px-6 py-4">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                Leaderboard Rankings
              </h2>
            </div>

            <div className="divide-y divide-white/8">
              {entries.map((player) => (
                <div
                  key={`${player.rank}-${player.username}`}
                  className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors sm:px-6 ${
                    player.is_current_user
                      ? "bg-cyan-500/12 ring-1 ring-inset ring-cyan-400/40"
                      : "hover:bg-white/[0.02]"
                  }`}
                >
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-bold ${
                        player.rank === 1
                          ? "border-amber-300/60 bg-amber-400/15 text-amber-200"
                          : player.rank === 2
                            ? "border-cyan-300/50 bg-cyan-400/15 text-cyan-200"
                            : player.rank === 3
                              ? "border-purple-400/50 bg-purple-400/15 text-purple-200"
                              : "border-white/10 bg-[#060a1b] text-slate-300"
                      }`}
                    >
                      #{player.rank}
                    </span>

                    <GamingAvatar
                      avatarId={player.avatar}
                      completedLevels={player.completed_levels}
                      size="sm"
                      className="h-10 w-10 rounded-xl"
                    />

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                          @{player.username}
                        </span>
                        {player.is_current_user && (
                          <span className="rounded-full border border-cyan-400/40 bg-cyan-400/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-slate-400">
                        Hero Lv.{player.current_level} • {player.stars} Stars
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-6 font-mono text-xs">
                    <div className="text-right">
                      <p className="text-[10px] uppercase text-slate-400">Cleared</p>
                      <p className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {player.completed_levels}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] uppercase text-slate-400">Streak</p>
                      <p className="inline-flex items-center gap-1 font-semibold text-amber-200">
                        <Flame className="h-3.5 w-3.5 text-amber-300" />
                        {player.streak_days}d
                      </p>
                    </div>

                    <div className="min-w-[78px] rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-right">
                      <p className="inline-flex items-center gap-1 font-bold text-cyan-200">
                        <Sparkles className="h-3 w-3" />
                        {player.xp} XP
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="border-t border-white/10 p-5 text-center">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleLoadMore}
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/12 px-5 py-2.5 font-mono text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 disabled:opacity-50 cursor-pointer"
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
