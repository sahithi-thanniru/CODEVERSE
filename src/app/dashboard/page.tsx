import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PlayerDashboard } from "@/components/dashboard/PlayerDashboard";
import { getAuthenticatedContext } from "@/lib/supabase/auth-helpers";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";

export const metadata: Metadata = {
  title: "Player Dashboard — CODEVERSE",
  description:
    "View your CODEVERSE hero profile, XP, Coins, Stars, and selected coding worlds.",
};

async function DashboardContent() {
  const ctx = await getAuthenticatedContext("/dashboard");

  if (
    ctx.profileStatus === "missing" ||
    (ctx.profileStatus === "found" && !ctx.profile?.onboarding_completed)
  ) {
    redirect("/onboarding");
  }

  const intelligence = await getAuthenticatedLearningIntelligence({
    userId: ctx.userId,
    profile: ctx.profile,
  });

  return (
    <PlayerDashboard
      email={ctx.email}
      fullNameFallback={ctx.fullNameFromMeta}
      usernameFallback={ctx.usernameFromMeta}
      profile={ctx.profile}
      profileStatus={ctx.profileStatus}
      profileErrorMessage={ctx.profileErrorMessage}
      completedLevelsCount={ctx.completedLevelsCount}
      progressRows={ctx.completedProgressRows}
      learningProfile={intelligence.learningProfile}
      migration007Pending={intelligence.schemaStatus.migration007Pending}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--cv-bg)] font-mono text-sm text-[var(--cv-rose)]">
          Loading your learning dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
