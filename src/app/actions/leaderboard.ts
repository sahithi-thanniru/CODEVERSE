"use server";

import {
  fetchLeaderboardPage,
  type LeaderboardEntry,
} from "@/lib/supabase/leaderboard";

export async function loadMoreLeaderboardAction(input: {
  offset: number;
  limit?: number;
}): Promise<{
  ok: boolean;
  entries: LeaderboardEntry[];
  error?: string;
}> {
  const safeOffset = Math.max(0, Math.floor(input.offset));
  const safeLimit = Math.min(25, Math.max(1, Math.floor(input.limit ?? 10)));

  const res = await fetchLeaderboardPage(safeLimit, safeOffset);
  if (res.errorMessage) {
    return { ok: false, entries: [], error: res.errorMessage };
  }
  return { ok: true, entries: res.entries };
}
