import type { Metadata } from "next";
import { Suspense } from "react";
import {
  BattleWorkspace,
  type BattleHistoryRow,
  type BattleStatsSummary,
} from "@/components/battle/BattleWorkspace";
import { AppHeader } from "@/components/worlds/AppHeader";
import { getAuthenticatedContext } from "@/lib/supabase/auth-helpers";
import { classifyProfileError } from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Coding Battle — CODEVERSE",
  description:
    "Compete in timed Quick Battles, Private Friend Rooms, and Practice coding challenges inside the CODEVERSE Arena.",
};

const DEFAULT_STATS: BattleStatsSummary = {
  battle_rating: 1000,
  battles_played: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  current_win_streak: 0,
  best_win_streak: 0,
  battle_xp: 0,
};

async function BattleContent() {
  const ctx = await getAuthenticatedContext("/battle");
  const supabase = await createClient();

  const [
    { data: statsRow, error: statsError },
    { data: historyRows, error: historyError },
  ] = await Promise.all([
    supabase
      .from("battle_stats")
      .select("*")
      .eq("user_id", ctx.userId)
      .maybeSingle(),
    supabase
      .from("battle_matches")
      .select("*")
      .eq("user_id", ctx.userId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const migrationReady =
    classifyProfileError(statsError) !== "table_missing" &&
    classifyProfileError(historyError) !== "table_missing";

  return (
    <>
      <AppHeader
        isAuthenticated={true}
        profile={ctx.profile}
        activePath="battle"
        completedLevelsCount={ctx.completedLevelsCount}
      />
      <main className="relative z-10 flex-1">
        <BattleWorkspace
          username={ctx.profile?.username || ctx.usernameFromMeta || "hero"}
          avatar={ctx.profile?.avatar || "cyber-knight"}
          completedLevelsCount={ctx.completedLevelsCount}
          stats={(statsRow as BattleStatsSummary | null) ?? DEFAULT_STATS}
          history={(historyRows as BattleHistoryRow[] | null) ?? []}
          migrationReady={migrationReady}
        />
      </main>
    </>
  );
}

export default function BattlePage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#050816] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_45%_at_15%_10%,rgba(139,92,246,0.16),transparent_60%),radial-gradient(ellipse_55%_45%_at_85%_85%,rgba(34,211,238,0.12),transparent_60%)]"
      />
      <div className="bg-cyber-grid pointer-events-none fixed inset-0 opacity-30" />

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center font-mono text-sm text-cyan-300">
            Entering Coding Battle Arena...
          </div>
        }
      >
        <BattleContent />
      </Suspense>
    </div>
  );
}
