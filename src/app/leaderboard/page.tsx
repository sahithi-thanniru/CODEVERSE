import type { Metadata } from "next";
import { Suspense } from "react";
import { LeaderboardView } from "@/components/leaderboard/LeaderboardView";
import { AppHeader } from "@/components/worlds/AppHeader";
import { getOptionalNavbarUser } from "@/lib/supabase/auth-helpers";
import { getLeaderboardContext } from "@/lib/supabase/leaderboard";
import type { UserProfile } from "@/types/profile";

export const metadata: Metadata = {
  title: "Global Leaderboard — CODEVERSE",
  description:
    "Live global CODEVERSE player rankings, XP standings, completed levels, and activity streaks.",
};

async function LeaderboardContent() {
  const [auth, board] = await Promise.all([
    getOptionalNavbarUser(),
    getLeaderboardContext(10),
  ]);

  const headerProfile: UserProfile | null = auth.profile
    ? {
        id: "current",
        full_name: "",
        username: auth.profile.username,
        avatar: auth.profile.avatar ?? "cyber-knight",
        preferred_languages: [],
        experience_level: "Beginner",
        xp: auth.profile.xp,
        coins: auth.profile.coins,
        stars: 0,
        current_level: 1,
        onboarding_completed: auth.profile.onboarding_completed,
        created_at: "",
        updated_at: "",
      }
    : null;

  return (
    <>
      <AppHeader
        isAuthenticated={auth.isAuthenticated}
        profile={headerProfile}
        activePath="leaderboard"
        completedLevelsCount={auth.profile?.completed_levels ?? 0}
      />
      <main className="relative z-10 flex-1">
        <LeaderboardView
          initialEntries={board.entries}
          myRank={board.myRank}
          totalPlayers={board.totalPlayers}
          rpcReady={board.rpcReady}
          errorMessage={board.errorMessage}
          isAuthenticated={auth.isAuthenticated}
        />
      </main>
    </>
  );
}

export default function LeaderboardPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--cv-bg)] text-[var(--cv-text)]">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center font-mono text-sm text-[var(--cv-rose)]">
            Loading Global Leaderboard...
          </div>
        }
      >
        <LeaderboardContent />
      </Suspense>
    </div>
  );
}
