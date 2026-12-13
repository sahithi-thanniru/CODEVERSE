"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Loader2,
  Play,
  Radar,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  cancelBattleRoomAction,
  createFriendBattleAction,
  joinFriendBattleAction,
  pollBattleRoomAction,
  runBattleCodeAction,
  startQuickMatchmakingAction,
  submitBattleSolutionAction,
  type BattleRoomState,
  type SubmitBattleResult,
} from "@/app/actions/battle";
import { CodeEditor } from "@/components/missions/CodeEditor";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import {
  BATTLE_CHALLENGES_PUBLIC,
  getPublicBattleChallenge,
  type BattleChallengePublic,
  type BattleDifficulty,
  type BattleLanguage,
} from "@/data/battle/challenges";
import { playBattleHorn, playBattleVictory } from "@/lib/audio/reward-sound";
import type { BattleEvaluationReport } from "@/lib/battle/safe-battle-evaluator";

export interface BattleStatsSummary {
  battle_rating: number;
  battles_played: number;
  wins: number;
  losses: number;
  draws: number;
  current_win_streak: number;
  best_win_streak: number;
  battle_xp: number;
}

export interface BattleHistoryRow {
  id: string;
  mode: string;
  challenge_id: string;
  language: string;
  opponent_label: string;
  outcome: string;
  user_score: number;
  opponent_score: number | null;
  passed_tests: number;
  total_tests: number;
  elapsed_seconds: number;
  battle_xp_awarded: number;
  rating_delta: number;
  created_at: string;
}

interface BattleWorkspaceProps {
  username: string;
  avatar: string;
  completedLevelsCount?: number;
  stats: BattleStatsSummary;
  history: BattleHistoryRow[];
  migrationReady: boolean;
}

type ScreenState =
  | { view: "hub" }
  | {
      view: "quick_queue";
      roomCode: string;
      challenge: BattleChallengePublic;
      language: BattleLanguage;
    }
  | {
      view: "friend_waiting";
      room: BattleRoomState;
      challenge: BattleChallengePublic;
    }
  | {
      view: "arena";
      mode: "quick" | "quick_demo" | "friend" | "practice";
      sessionToken: string;
      challenge: BattleChallengePublic;
      language: BattleLanguage;
      room: BattleRoomState | null;
      opponent: {
        username: string;
        avatar: string;
        ratingLabel: string;
        isDemo?: boolean;
      };
    }
  | {
      view: "results";
      mode: "quick" | "quick_demo" | "friend" | "practice";
      challenge: BattleChallengePublic;
      language: BattleLanguage;
      result: SubmitBattleResult;
      elapsedSeconds: number;
      opponentLabel: string;
      opponentScore: number | null;
    };

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function BattleWorkspace({
  username,
  avatar,
  completedLevelsCount = 0,
  stats,
  history,
  migrationReady,
}: BattleWorkspaceProps) {
  const router = useRouter();
  const [screen, setScreen] = useState<ScreenState>({ view: "hub" });
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<BattleDifficulty>("Easy");
  const [selectedPracticeId, setSelectedPracticeId] = useState<string>(
    BATTLE_CHALLENGES_PUBLIC[0].id
  );
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [queueSeconds, setQueueSeconds] = useState(0);

  // Arena active state
  const [code, setCode] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState(180);
  const [runReport, setRunReport] = useState<BattleEvaluationReport | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const winPct =
    stats.battles_played > 0
      ? Math.round((stats.wins / stats.battles_played) * 100)
      : 0;

  // Countdown clock when inside Arena
  useEffect(() => {
    if (screen.view !== "arena") return;
    if (screen.room && (screen.room.is_host ? screen.room.host.submitted : screen.room.guest?.submitted)) {
      return;
    }

    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen]);

  // Poll quick matchmaking queue / friend waiting room / waiting for opponent submission
  useEffect(() => {
    if (
      screen.view !== "quick_queue" &&
      screen.view !== "friend_waiting" &&
      !(screen.view === "arena" && screen.room && screen.room.status !== "completed")
    ) {
      return;
    }

    const roomCode =
      screen.view === "quick_queue"
        ? screen.roomCode
        : screen.view === "friend_waiting"
          ? screen.room.room_code
          : screen.room?.room_code;

    if (!roomCode) return;

    const timer = window.setInterval(async () => {
      if (screen.view === "quick_queue") {
        setQueueSeconds((q) => q + 2);
      }

      const res = await pollBattleRoomAction(roomCode);
      if (!res.ok || !res.room) return;
      const room = res.room;

      if (
        (screen.view === "quick_queue" || screen.view === "friend_waiting") &&
        room.status === "active" &&
        room.guest
      ) {
        const ch =
          getPublicBattleChallenge(room.challenge_id) ??
          BATTLE_CHALLENGES_PUBLIC[0];
        const opp = room.is_host ? room.guest : room.host;
        const tpl =
          ch.supportedLanguages.find((l) => l.language === room.language) ??
          ch.supportedLanguages[0];
        setCode(tpl.starterCode);
        setRemainingSeconds(room.time_limit_seconds);
        setRunReport(null);
        playBattleHorn();
        setScreen({
          view: "arena",
          mode: room.mode,
          sessionToken: `room_${room.id}`,
          challenge: ch,
          language: tpl.language,
          room,
          opponent: {
            username: `@${opp.username}`,
            avatar: opp.avatar,
            ratingLabel: `Rating ${opp.battle_rating}`,
          },
        });
        return;
      }

      if (screen.view === "arena" && room.status === "completed") {
        const opp = room.is_host ? room.guest : room.host;
        const me = room.is_host ? room.host : room.guest;
        playBattleVictory();
        setScreen({
          view: "results",
          mode: room.mode,
          challenge: screen.challenge,
          language: screen.language,
          elapsedSeconds: me?.elapsed_seconds ?? 0,
          opponentLabel: opp ? `@${opp.username}` : "Opponent",
          opponentScore: opp?.score ?? null,
          result: {
            ok: true,
            room,
            evaluation: runReport ?? undefined,
            battleXpAwarded:
              room.winner_role === "draw"
                ? 70
                : (room.is_host && room.winner_role === "host") ||
                    (!room.is_host && room.winner_role === "guest")
                  ? 120
                  : 40,
            ratingDelta:
              room.winner_role === "draw"
                ? 5
                : (room.is_host && room.winner_role === "host") ||
                    (!room.is_host && room.winner_role === "guest")
                  ? 25
                  : -15,
            newRating: stats.battle_rating,
            newBattleXp: stats.battle_xp,
          },
        });
        router.refresh();
      } else if (screen.view === "arena") {
        setScreen((prev) =>
          prev.view === "arena" ? { ...prev, room } : prev
        );
      }
    }, 2200);

    return () => window.clearInterval(timer);
  }, [screen, runReport, router, stats.battle_rating, stats.battle_xp]);

  const enterPracticeArena = (
    challenge: BattleChallengePublic,
    mode: "practice" | "quick_demo"
  ) => {
    const langTpl = challenge.supportedLanguages[0];
    setCode(langTpl.starterCode);
    setRemainingSeconds(challenge.timeLimitSeconds);
    setRunReport(null);
    setActionError(null);
    playBattleHorn();

    const token =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${mode}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    setScreen({
      view: "arena",
      mode,
      sessionToken: token,
      challenge,
      language: langTpl.language,
      room: null,
      opponent:
        mode === "quick_demo"
          ? {
              username: "Practice Benchmark (Demo Mode)",
              avatar: "void-ranger",
              ratingLabel: "Automated Target • No Live Player Online",
              isDemo: true,
            }
          : {
              username: "Timed Practice Solo",
              avatar,
              ratingLabel: "Independent Timed Challenge",
              isDemo: true,
            },
    });
  };

  const handleStartQuickBattle = () => {
    setActionError(null);
    setQueueSeconds(0);
    startTransition(async () => {
      const res = await startQuickMatchmakingAction({
        difficulty: selectedDifficulty,
      });
      if (!res.ok || !res.roomCode || !res.challengeId) {
        setActionError(res.error ?? "Unable to enter matchmaking.");
        return;
      }

      const ch =
        getPublicBattleChallenge(res.challengeId) ??
        BATTLE_CHALLENGES_PUBLIC[0];

      if (res.matched) {
        const roomRes = await pollBattleRoomAction(res.roomCode);
        if (roomRes.ok && roomRes.room && roomRes.room.guest) {
          const room = roomRes.room;
          const opp = room.is_host ? room.guest! : room.host;
          const tpl =
            ch.supportedLanguages.find((l) => l.language === room.language) ??
            ch.supportedLanguages[0];
          setCode(tpl.starterCode);
          setRemainingSeconds(room.time_limit_seconds);
          setRunReport(null);
          playBattleHorn();
          setScreen({
            view: "arena",
            mode: "quick",
            sessionToken: `room_${room.id}`,
            challenge: ch,
            language: tpl.language,
            room,
            opponent: {
              username: `@${opp.username}`,
              avatar: opp.avatar,
              ratingLabel: `Rating ${opp.battle_rating}`,
            },
          });
          return;
        }
      }

      setScreen({
        view: "quick_queue",
        roomCode: res.roomCode,
        challenge: ch,
        language: res.language ?? ch.supportedLanguages[0].language,
      });
    });
  };

  const handleCreateFriendRoom = () => {
    setActionError(null);
    startTransition(async () => {
      const res = await createFriendBattleAction({
        difficulty: selectedDifficulty,
      });
      if (!res.ok || !res.room) {
        setActionError(res.error ?? "Failed to create friend room.");
        return;
      }
      const ch =
        getPublicBattleChallenge(res.room.challenge_id) ??
        BATTLE_CHALLENGES_PUBLIC[0];
      setScreen({ view: "friend_waiting", room: res.room, challenge: ch });
    });
  };

  const handleJoinFriendRoom = () => {
    setActionError(null);
    if (!joinCodeInput.trim()) {
      setActionError("Enter a battle room code first.");
      return;
    }
    startTransition(async () => {
      const res = await joinFriendBattleAction(joinCodeInput);
      if (!res.ok || !res.room) {
        setActionError(res.error ?? "Unable to join that battle room.");
        return;
      }
      const room = res.room;
      const ch =
        getPublicBattleChallenge(room.challenge_id) ??
        BATTLE_CHALLENGES_PUBLIC[0];
      const opp = room.is_host ? room.guest : room.host;
      const tpl =
        ch.supportedLanguages.find((l) => l.language === room.language) ??
        ch.supportedLanguages[0];
      setCode(tpl.starterCode);
      setRemainingSeconds(room.time_limit_seconds);
      setRunReport(null);
      playBattleHorn();
      setScreen({
        view: "arena",
        mode: room.mode,
        sessionToken: `room_${room.id}`,
        challenge: ch,
        language: tpl.language,
        room,
        opponent: {
          username: opp ? `@${opp.username}` : "Host",
          avatar: opp?.avatar ?? "cyber-knight",
          ratingLabel: `Rating ${opp?.battle_rating ?? 1000}`,
        },
      });
    });
  };

  const handleRunCode = () => {
    if (screen.view !== "arena") return;
    setActionError(null);
    startTransition(async () => {
      const report = await runBattleCodeAction({
        challengeId: screen.challenge.id,
        language: screen.language,
        code,
      });
      setRunReport(report);
    });
  };

  const handleSubmitSolution = () => {
    if (screen.view !== "arena") return;
    setActionError(null);
    const elapsed = Math.max(
      1,
      screen.challenge.timeLimitSeconds - remainingSeconds
    );

    startTransition(async () => {
      const res = await submitBattleSolutionAction({
        mode: screen.mode,
        roomCode: screen.room?.room_code ?? null,
        sessionToken: screen.sessionToken,
        challengeId: screen.challenge.id,
        language: screen.language,
        code,
        elapsedSeconds: elapsed,
      });

      if (!res.ok) {
        setActionError(res.error ?? "Failed to submit solution.");
        if (res.evaluation) setRunReport(res.evaluation);
        return;
      }

      if (res.evaluation) setRunReport(res.evaluation);

      // If 2-player room and opponent has not submitted yet, keep polling cleanly
      if (res.room && res.room.status !== "completed") {
        setScreen((prev) =>
          prev.view === "arena" ? { ...prev, room: res.room! } : prev
        );
        return;
      }

      playBattleVictory();
      const opp = res.room
        ? res.room.is_host
          ? res.room.guest
          : res.room.host
        : null;

      setScreen({
        view: "results",
        mode: screen.mode,
        challenge: screen.challenge,
        language: screen.language,
        result: res,
        elapsedSeconds: elapsed,
        opponentLabel: opp ? `@${opp.username}` : screen.opponent.username,
        opponentScore: opp?.score ?? null,
      });
      router.refresh();
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {!migrationReady && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Run <code>supabase/migrations/005_coding_battle_and_settings.sql</code>{" "}
            in your Supabase SQL Editor to enable Battle Rating, Friend Battle Rooms, Quick Matchmaking, and Match History persistence.
          </span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-xs text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* ===================== VIEW 1: BATTLE DASHBOARD HUB ===================== */}
      {screen.view === "hub" && (
        <div className="space-y-8">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-surface relative overflow-hidden rounded-3xl border border-white/12 p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_90%_10%,rgba(168,85,247,0.18),transparent_60%),radial-gradient(ellipse_55%_50%_at_10%_90%,rgba(34,211,238,0.14),transparent_60%)]"
            />
            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/35 bg-purple-500/15 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-purple-200">
                  <Swords className="h-3.5 w-3.5 text-cyan-300" />
                  Competitive Code Arena
                </span>
                <h1 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white sm:text-4xl">
                  Coding Battle
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-300">
                  Challenge live opponents, spin up private Friend Battle rooms, or sharpen speed in timed Practice Battles. Competitive rating & Battle XP are tracked separately from World progression.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#060b1d]/90 px-4 py-3">
                <GamingAvatar
                  avatarId={avatar}
                  completedLevels={completedLevelsCount}
                  size="sm"
                />
                <div>
                  <p className="font-mono text-xs font-bold text-cyan-200">
                    @{username}
                  </p>
                  <p className="font-mono text-[11px] text-purple-200">
                    Rating {stats.battle_rating} • {stats.battle_xp} Battle XP
                  </p>
                </div>
              </div>
            </div>

            {/* 6 Battle Stats Cards */}
            <div className="relative z-10 mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: "Battle Rating", value: stats.battle_rating, cls: "text-cyan-300" },
                { label: "Battles Played", value: stats.battles_played, cls: "text-white" },
                { label: "Wins", value: stats.wins, cls: "text-emerald-300" },
                { label: "Losses", value: stats.losses, cls: "text-rose-300" },
                { label: "Win Rate", value: `${winPct}%`, cls: "text-purple-200" },
                { label: "Win Streak", value: `${stats.current_win_streak}🔥`, cls: "text-amber-200" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-[#060a1c]/90 p-3.5 text-center"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {stat.label}
                  </p>
                  <p
                    className={`mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold ${stat.cls}`}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Difficulty Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
              Select Battle Mode
            </h2>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-slate-400">Difficulty:</span>
              {(["Easy", "Medium", "Hard"] as BattleDifficulty[]).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
                    selectedDifficulty === diff
                      ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                      : "border-white/10 bg-[#070c22] text-slate-400 hover:text-white"
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Modes Grid */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* 1. Quick Battle */}
            <article className="card-surface flex flex-col justify-between rounded-3xl border border-purple-400/30 p-6">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/40 bg-purple-500/15 text-purple-300">
                  <Radar className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Quick Battle
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Skill-based queue matching you with another available CODEVERSE player near your {stats.battle_rating} rating. Falls back cleanly to clearly labelled Demo Practice if nobody is queued.
                </p>
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={handleStartQuickBattle}
                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"
              >
                <Swords className="h-4 w-4" />
                Find Quick Match
              </button>
            </article>

            {/* 2. Friend Battle */}
            <article className="card-surface flex flex-col justify-between rounded-3xl border border-cyan-400/30 p-6">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Friend Battle
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Create a private room with a unique room code or join a friend&apos;s room directly to compete head-to-head on the same challenge.
                </p>

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="ROOM CODE"
                    maxLength={8}
                    aria-label="Friend battle room code"
                    className="w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 font-mono text-xs uppercase text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleJoinFriendRoom}
                    className="shrink-0 cursor-pointer rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-3.5 py-2 font-mono text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                  >
                    Join
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={handleCreateFriendRoom}
                className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0b1330] px-4 py-3 text-sm font-semibold text-white hover:border-cyan-400/50 disabled:opacity-50"
              >
                Create Private Room
              </button>
            </article>

            {/* 3. Practice Battle */}
            <article className="card-surface flex flex-col justify-between rounded-3xl border border-white/12 p-6">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                  <Flame className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Practice Battle
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Solve timed competitive coding challenges independently with server-verified hidden test cases and earn Practice Battle XP.
                </p>
                <select
                  aria-label="Practice challenge selection"
                  value={selectedPracticeId}
                  onChange={(e) => setSelectedPracticeId(e.target.value)}
                  className="mt-4 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                >
                  {BATTLE_CHALLENGES_PUBLIC.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title} ({ch.difficulty})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  const ch =
                    getPublicBattleChallenge(selectedPracticeId) ??
                    BATTLE_CHALLENGES_PUBLIC[0];
                  enterPracticeArena(ch, "practice");
                }}
                className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-500/25"
              >
                <Play className="h-4 w-4" />
                Start Solo Practice Battle
              </button>
            </article>
          </div>

          {/* Battle History */}
          <section className="card-surface rounded-3xl border border-white/12 p-6">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
              Recent Battle History
            </h2>

            {history.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">
                No battles completed yet. Enter Quick Battle, Friend Battle, or Practice Battle above to record your first match!
              </p>
            ) : (
              <div className="mt-4 divide-y divide-white/8">
                {history.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 font-mono text-xs"
                  >
                    <div>
                      <span className="font-bold text-white">
                        {getPublicBattleChallenge(row.challenge_id)?.title ??
                          row.challenge_id}
                      </span>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {row.mode.toUpperCase()} • {row.language} • vs{" "}
                        {row.opponent_label}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          row.outcome === "win"
                            ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                            : row.outcome === "loss"
                              ? "border-rose-400/40 bg-rose-500/15 text-rose-200"
                              : "border-cyan-400/35 bg-cyan-500/12 text-cyan-200"
                        }`}
                      >
                        {row.outcome}
                      </span>
                      <span className="text-slate-300">
                        Score {row.user_score} ({row.passed_tests}/{row.total_tests})
                      </span>
                      <span className="text-purple-200">
                        +{row.battle_xp_awarded} Battle XP
                      </span>
                      {row.rating_delta !== 0 && (
                        <span
                          className={
                            row.rating_delta > 0
                              ? "text-emerald-300"
                              : "text-rose-300"
                          }
                        >
                          {row.rating_delta > 0
                            ? `+${row.rating_delta}`
                            : row.rating_delta}{" "}
                          Rating
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================== VIEW 2: QUICK BATTLE MATCHMAKING QUEUE ===================== */}
      {screen.view === "quick_queue" && (
        <div className="mx-auto max-w-lg">
          <div className="card-surface rounded-3xl border border-purple-400/35 p-8 text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-cyan-400/70 bg-purple-500/15"
            >
              <Radar className="h-9 w-9 text-cyan-300" />
            </motion.div>

            <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
              Searching for Skill-Matched Opponent...
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Queue Room{" "}
              <code className="font-mono text-cyan-300">{screen.roomCode}</code>{" "}
              • Rating Target ~{stats.battle_rating} • Elapsed {queueSeconds}s
            </p>

            {queueSeconds >= 4 && (
              <div className="mt-5 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-100">
                No other real human player is currently queued. You can stay in the live queue or start a clearly labelled{" "}
                <strong>Practice Benchmark (Demo Mode)</strong> without faking a multiplayer opponent.
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={async () => {
                  await cancelBattleRoomAction(screen.roomCode);
                  enterPracticeArena(screen.challenge, "quick_demo");
                }}
                className="cursor-pointer rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white"
              >
                Launch Practice Benchmark (Demo)
              </button>
              <button
                type="button"
                onClick={async () => {
                  await cancelBattleRoomAction(screen.roomCode);
                  setScreen({ view: "hub" });
                }}
                className="cursor-pointer rounded-xl border border-white/15 bg-[#080d22] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancel Queue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== VIEW 3: FRIEND BATTLE WAITING ROOM ===================== */}
      {screen.view === "friend_waiting" && (
        <div className="mx-auto max-w-xl">
          <div className="card-surface rounded-3xl border border-cyan-400/35 p-8 text-center">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
              Private Friend Battle Room
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
              Share Room Code With Your Friend
            </h2>

            <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-cyan-400/45 bg-[#050918] px-6 py-4">
              <span className="font-mono text-3xl font-extrabold tracking-[0.22em] text-cyan-200">
                {screen.room.room_code}
              </span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(screen.room.room_code);
                  setCopiedCode(true);
                  window.setTimeout(() => setCopiedCode(false), 1800);
                }}
                className="cursor-pointer rounded-lg border border-white/15 bg-white/5 p-2 text-slate-200 hover:text-cyan-300"
                aria-label="Copy room code"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
            {copiedCode && (
              <p className="mt-2 font-mono text-xs text-emerald-300">
                Room code copied!
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-4 text-left">
              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4">
                <p className="font-mono text-[10px] uppercase text-emerald-300">
                  Host Ready
                </p>
                <p className="mt-1 font-bold text-white">@{username}</p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-[#060b1d] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  Challenger Status
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm text-amber-200">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Waiting for friend...
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                await cancelBattleRoomAction(screen.room.room_code);
                setScreen({ view: "hub" });
              }}
              className="mt-6 cursor-pointer rounded-xl border border-white/15 bg-[#080d22] px-5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              Cancel Room
            </button>
          </div>
        </div>
      )}

      {/* ===================== VIEW 4: BATTLE ARENA ===================== */}
      {screen.view === "arena" && (
        <div className="space-y-6">
          {/* Player vs Opponent HUD & Countdown */}
          <div className="card-surface flex flex-col justify-between gap-4 rounded-3xl border border-white/12 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <GamingAvatar
                avatarId={avatar}
                completedLevels={completedLevelsCount}
                size="sm"
              />
              <div>
                <p className="font-mono text-sm font-bold text-cyan-200">
                  @{username} (You)
                </p>
                <p className="font-mono text-[11px] text-slate-400">
                  Rating {stats.battle_rating}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <div
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2 font-mono text-lg font-extrabold ${
                  remainingSeconds <= 30
                    ? "border-rose-400/60 bg-rose-500/15 text-rose-200"
                    : "border-cyan-400/45 bg-cyan-500/12 text-cyan-200"
                }`}
              >
                <Clock className="h-4 w-4" />
                {formatClock(remainingSeconds)}
              </div>
              {screen.room && (
                <span className="mt-1 font-mono text-[10px] text-slate-400">
                  Room {screen.room.room_code}
                </span>
              )}
            </div>

            <div className="flex items-center justify-end gap-3">
              <div className="text-right">
                <p className="font-mono text-sm font-bold text-purple-200">
                  {screen.opponent.username}
                </p>
                <p className="font-mono text-[11px] text-slate-400">
                  {screen.opponent.ratingLabel}
                </p>
              </div>
              <GamingAvatar avatarId={screen.opponent.avatar} size="sm" />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Challenge Description & Test Output */}
            <div className="space-y-5 lg:col-span-5">
              <div className="card-surface rounded-3xl border border-white/12 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-0.5 font-mono text-[11px] font-bold text-purple-200">
                    {screen.challenge.difficulty}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    Limit: {formatClock(screen.challenge.timeLimitSeconds)}
                  </span>
                </div>

                <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                  {screen.challenge.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                  {screen.challenge.description}
                </p>

                <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
                  {screen.challenge.constraints.map((c) => (
                    <li key={c} className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Sample Test Cases (+ Server Hidden Tests on Submit)
                  </p>
                  {screen.challenge.sampleTests.map((tc) => (
                    <div
                      key={tc.id}
                      className="rounded-xl border border-white/8 bg-[#050918]/90 p-3 font-mono text-xs"
                    >
                      <p className="text-cyan-200">{tc.inputPreview}</p>
                      <p className="mt-1 text-emerald-300">
                        Expected: {tc.expectedOutput}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {runReport && (
                <div className="card-surface rounded-3xl border border-cyan-400/30 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                      Test Verification ({runReport.passedCount}/
                      {runReport.totalCount})
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {runReport.executionNotice}
                  </p>
                  <div className="space-y-2">
                    {runReport.results.map((r) => (
                      <div
                        key={r.id}
                        className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs ${
                          r.passed
                            ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                            : "border-rose-400/30 bg-rose-500/10 text-rose-200"
                        }`}
                      >
                        {r.passed ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        )}
                        <div>
                          <p className="font-semibold">{r.label}</p>
                          <p className="text-[11px] opacity-85">{r.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Code Editor + Action Bar */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {screen.challenge.supportedLanguages.map((tpl) => (
                    <button
                      key={tpl.language}
                      type="button"
                      disabled={Boolean(screen.room)}
                      onClick={() => {
                        setScreen((prev) =>
                          prev.view === "arena"
                            ? { ...prev, language: tpl.language }
                            : prev
                        );
                        setCode(tpl.starterCode);
                      }}
                      className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold disabled:cursor-not-allowed ${
                        screen.language === tpl.language
                          ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                          : "border-white/10 bg-[#070c22] text-slate-400"
                      }`}
                    >
                      {tpl.language}
                    </button>
                  ))}
                </div>

                {screen.room &&
                  (screen.room.is_host
                    ? screen.room.host.submitted
                    : screen.room.guest?.submitted) && (
                    <span className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs text-amber-200">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Submitted! Waiting for opponent...
                    </span>
                  )}
              </div>

              <CodeEditor
                value={code}
                onChange={setCode}
                starterCode={
                  screen.challenge.supportedLanguages.find(
                    (l) => l.language === screen.language
                  )?.starterCode ?? ""
                }
                languageLabel={screen.language}
                enableAIMentor={screen.mode === "practice"}
                disabled={
                  Boolean(
                    screen.room &&
                      (screen.room.is_host
                        ? screen.room.host.submitted
                        : screen.room.guest?.submitted)
                  )
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setScreen({ view: "hub" })}
                  className="cursor-pointer rounded-xl border border-white/12 bg-[#080d22] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Leave Arena
                </button>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleRunCode}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-[#0b1330] px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:border-cyan-400/50 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Run Code
                  </button>

                  <button
                    type="button"
                    disabled={
                      isPending ||
                      Boolean(
                        screen.room &&
                          (screen.room.is_host
                            ? screen.room.host.submitted
                            : screen.room.guest?.submitted)
                      )
                    }
                    onClick={handleSubmitSolution}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_22px_-6px_rgba(34,211,238,0.55)] hover:brightness-110 disabled:opacity-50"
                  >
                    {isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    Submit Solution
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== VIEW 5: BATTLE RESULTS ===================== */}
      {screen.view === "results" && (
        <div className="mx-auto max-w-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-surface rounded-3xl border border-cyan-400/40 p-7 text-center sm:p-10"
          >
            <div className="flex items-center justify-center gap-4">
              <GamingAvatar
                avatarId={avatar}
                completedLevels={completedLevelsCount}
                size="md"
              />
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/45 bg-amber-500/15">
                <Trophy className="h-7 w-7 text-amber-300" />
              </div>
            </div>

            <span className="mt-4 inline-block font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
              {screen.mode === "practice"
                ? "Practice Battle Complete"
                : screen.mode === "quick_demo"
                  ? "Practice Benchmark Complete"
                  : screen.result.room?.winner_role === "draw"
                    ? "Battle Draw"
                    : (screen.result.room?.is_host &&
                          screen.result.room?.winner_role === "host") ||
                        (!screen.result.room?.is_host &&
                          screen.result.room?.winner_role === "guest")
                      ? "Victory!"
                      : "Battle Finished"}
            </span>

            <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
              {screen.challenge.title}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              @{username} vs {screen.opponentLabel} • {screen.language}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-[#060b1d] p-3.5">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  Your Score
                </p>
                <p className="mt-1 text-xl font-bold text-cyan-300">
                  {screen.result.evaluation?.score ??
                    (screen.result.room?.is_host
                      ? screen.result.room.host.score
                      : screen.result.room?.guest?.score) ??
                    0}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#060b1d] p-3.5">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  Tests Passed
                </p>
                <p className="mt-1 text-xl font-bold text-emerald-300">
                  {screen.result.evaluation?.passedCount ?? 0}/
                  {screen.result.evaluation?.totalCount ?? 4}
                </p>
              </div>
              <div className="rounded-2xl border border-purple-400/35 bg-purple-500/12 p-3.5">
                <p className="font-mono text-[10px] uppercase text-purple-300">
                  Battle XP
                </p>
                <p className="mt-1 flex items-center justify-center gap-1 text-xl font-bold text-purple-200">
                  <Sparkles className="h-4 w-4" />+
                  {screen.result.battleXpAwarded ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-400/35 bg-amber-500/12 p-3.5">
                <p className="font-mono text-[10px] uppercase text-amber-300">
                  Rating Change
                </p>
                <p className="mt-1 flex items-center justify-center gap-1 text-xl font-bold text-amber-200">
                  <Award className="h-4 w-4" />
                  {(screen.result.ratingDelta ?? 0) >= 0
                    ? `+${screen.result.ratingDelta ?? 0}`
                    : screen.result.ratingDelta}
                </p>
              </div>
            </div>

            {screen.opponentScore !== null && (
              <p className="mt-4 font-mono text-xs text-slate-300">
                Opponent Score ({screen.opponentLabel}):{" "}
                <strong className="text-white">{screen.opponentScore}</strong> •{" "}
                Time Taken: {formatClock(screen.elapsedSeconds)}
              </p>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => enterPracticeArena(screen.challenge, "practice")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Rematch (Solo)
              </button>
              <button
                type="button"
                onClick={() => setScreen({ view: "hub" })}
                className="cursor-pointer rounded-xl border border-white/15 bg-[#080d22] px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-cyan-400/45"
              >
                Battle Hub
              </button>
              <Link
                href="/dashboard"
                className="rounded-xl border border-white/12 bg-[#080d22] px-5 py-2.5 text-sm font-semibold text-slate-300 hover:text-white"
              >
                Dashboard
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
