import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { getAuthenticatedContext } from "@/lib/supabase/auth-helpers";

export const metadata: Metadata = {
  title: "Hero Onboarding — CODEVERSE",
  description:
    "Choose your username, avatar, coding languages, and skill rank in CODEVERSE.",
};

async function OnboardingContent() {
  const ctx = await getAuthenticatedContext("/onboarding");

  if (ctx.profileStatus === "found" && ctx.profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  return (
    <OnboardingWizard
      initialUsername={ctx.profile?.username || ctx.usernameFromMeta || ""}
      initialAvatar={ctx.profile?.avatar || "cyber-knight"}
      initialLanguages={ctx.profile?.preferred_languages ?? []}
      initialExperience={ctx.profile?.experience_level || "Beginner"}
      userCoins={ctx.profile?.coins ?? 0}
      initialError={ctx.profileErrorMessage}
    />
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--cv-bg)] font-mono text-sm text-[var(--cv-rose)]">
          Initializing onboarding...
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
