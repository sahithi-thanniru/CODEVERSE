import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface LeaderboardEntry {
  rank: number;
  username: string;
  avatar: string;
  xp: number;
  current_level: number;
  stars: number;
  completed_levels: number;
  streak_days: number;
  is_current_user: boolean;
  total_players: number;
}

export interface MyLeaderboardRank {
  rank: number;
  username: string;
  avatar: string;
  xp: number;
  current_level: number;
  stars: number;
  completed_levels: number;
  streak_days: number;
  total_players: number;
}

export interface LeaderboardContext {
  entries: LeaderboardEntry[];
  myRank: MyLeaderboardRank | null;
  totalPlayers: number;
  rpcReady: boolean;
  errorMessage: string | null;
}

function normalizeEntry(raw: Record<string, unknown>): LeaderboardEntry {
  return {
    rank: Number(raw.rank ?? 0),
    username: String(raw.username ?? "hero"),
    avatar: String(raw.avatar ?? "cyber-knight"),
    xp: Number(raw.xp ?? 0),
    current_level: Number(raw.current_level ?? 1),
    stars: Number(raw.stars ?? 0),
    completed_levels: Number(raw.completed_levels ?? 0),
    streak_days: Number(raw.streak_days ?? 0),
    is_current_user: Boolean(raw.is_current_user),
    total_players: Number(raw.total_players ?? 0),
  };
}

export async function fetchLeaderboardPage(
  limit = 10,
  offset = 0
): Promise<{
  entries: LeaderboardEntry[];
  rpcReady: boolean;
  errorMessage: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_leaderboard", {
    p_limit: limit,
    p_offset: offset,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (
      error.code === "42883" ||
      msg.includes("could not find the function")
    ) {
      return {
        entries: [],
        rpcReady: false,
        errorMessage: null,
      };
    }

    return {
      entries: [],
      rpcReady: true,
      errorMessage: error.message,
    };
  }

  const rows = Array.isArray(data)
    ? data.map((row) => normalizeEntry(row as Record<string, unknown>))
    : [];

  return {
    entries: rows,
    rpcReady: true,
    errorMessage: null,
  };
}

export async function getLeaderboardContext(
  initialLimit = 10
): Promise<LeaderboardContext> {
  await io();

  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    pageResult,
  ] = await Promise.all([
    supabase.auth.getUser(),
    fetchLeaderboardPage(initialLimit, 0),
  ]);

  let myRank: MyLeaderboardRank | null = null;
  if (user && pageResult.rpcReady) {
    const { data: myData } = await supabase.rpc("get_my_leaderboard_rank");
    const first = Array.isArray(myData) ? myData[0] : myData;
    if (first) {
      const r = first as Record<string, unknown>;
      myRank = {
        rank: Number(r.rank ?? 0),
        username: String(r.username ?? "hero"),
        avatar: String(r.avatar ?? "cyber-knight"),
        xp: Number(r.xp ?? 0),
        current_level: Number(r.current_level ?? 1),
        stars: Number(r.stars ?? 0),
        completed_levels: Number(r.completed_levels ?? 0),
        streak_days: Number(r.streak_days ?? 0),
        total_players: Number(r.total_players ?? 0),
      };
    }
  }

  const totalPlayers =
    pageResult.entries[0]?.total_players ?? myRank?.total_players ?? 0;

  return {
    entries: pageResult.entries,
    myRank,
    totalPlayers,
    rpcReady: pageResult.rpcReady,
    errorMessage: pageResult.errorMessage,
  };
}
