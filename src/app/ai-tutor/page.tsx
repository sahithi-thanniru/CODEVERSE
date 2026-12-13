import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AITutorWorkspace,
  type AIStudioTab,
  type BossAttemptHistoryItem,
} from "@/components/ai/AITutorWorkspace";
import { AppHeader } from "@/components/worlds/AppHeader";
import { getWorldBySlug } from "@/data/worlds";
import { getAIProviderStatus } from "@/lib/ai/ai-provider";
import { getAuthenticatedContext } from "@/lib/supabase/auth-helpers";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";
import { classifyProfileError } from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import type { WorldSlug } from "@/types/worlds";

export const metadata: Metadata = {
  title: "AI Personal Tutor & Boss Arena — CODEVERSE",
  description:
    "Personalized AI coding tutor, safe validated question lab, and adaptive boss challenges tailored to your CODEVERSE learning profile.",
};

async function AITutorContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; world?: string }>;
}) {
  const [params, ctx] = await Promise.all([
    searchParams,
    getAuthenticatedContext("/ai-tutor"),
  ]);

  const supabase = await createClient();
  const [intel, bossHistoryRes, draftsCountRes] = await Promise.all([
    getAuthenticatedLearningIntelligence({
      userId: ctx.userId,
      profile: ctx.profile,
    }),
    supabase
      .from("adaptive_boss_attempts")
      .select(
        "id, world_slug, focus_mode, difficulty, concepts_tested, passed, score, hints_used, elapsed_seconds, created_at"
      )
      .eq("user_id", ctx.userId)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("ai_generated_questions")
      .select("id", { count: "exact", head: true })
      .eq("created_by", ctx.userId),
  ]);

  const migration008Pending =
    classifyProfileError(bossHistoryRes.error) === "table_missing" ||
    classifyProfileError(draftsCountRes.error) === "table_missing";

  const initialTab: AIStudioTab =
    params.tab === "generator"
      ? "generator"
      : params.tab === "boss"
        ? "boss"
        : "tutor";

  const initialWorld =
    params.world && getWorldBySlug(params.world)
      ? (params.world as WorldSlug)
      : undefined;

  return (
    <>
      <AppHeader
        isAuthenticated={true}
        profile={ctx.profile}
        activePath="ai-tutor"
        completedLevelsCount={ctx.completedLevelsCount}
      />
      <main className="relative z-10 flex-1">
        <AITutorWorkspace
          initialTab={initialTab}
          initialWorldSlug={initialWorld}
          learningProfile={intel.learningProfile}
          providerStatus={getAIProviderStatus()}
          bossHistory={
            bossHistoryRes.error
              ? []
              : ((bossHistoryRes.data as BossAttemptHistoryItem[] | null) ?? [])
          }
          pendingDraftCount={draftsCountRes.error ? 0 : draftsCountRes.count ?? 0}
          migration008Pending={migration008Pending}
        />
      </main>
    </>
  );
}

export default function AITutorPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; world?: string }>;
}) {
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
            Initializing AI Personal Tutor Studio...
          </div>
        }
      >
        <AITutorContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
