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
    <div className="relative flex min-h-screen flex-col bg-[var(--cv-bg)] text-[var(--cv-text)]">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center font-mono text-sm text-[var(--cv-rose)]">
            Entering Coding Battle Arena...
          </div>
        }
      >
        <BattleContent />
      </Suspense>
    </div>
  );
}
