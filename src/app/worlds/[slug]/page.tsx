import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/worlds/AppHeader";
import { WorldMapView } from "@/components/worlds/WorldMapView";
import { ALL_WORLDS_FOR_ROUTING, getWorldBySlug } from "@/data/worlds";
import { buildAdaptiveWorldGuidance } from "@/lib/ai/recommendation-engine";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";
import { getWorldsUserContext } from "@/lib/supabase/worlds";

export function generateStaticParams() {
  return ALL_WORLDS_FOR_ROUTING.map((world) => ({ slug: world.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const world = getWorldBySlug(slug);
  if (!world) {
    return { title: "World Not Found — CODEVERSE" };
  }
  return {
    title: `${world.name} — CODEVERSE`,
    description: world.shortDescription,
  };
}

async function WorldDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const world = getWorldBySlug(slug);
  if (!world) notFound();

  const ctx = await getWorldsUserContext();
  const intelligence =
    ctx.isAuthenticated && ctx.userId
      ? await getAuthenticatedLearningIntelligence({
          userId: ctx.userId,
          profile: ctx.profile,
          progressRows: ctx.progressRows,
          worldStates: ctx.worldStates,
          telemetryRows: ctx.telemetryRows,
        })
      : null;
  const worldState =
    ctx.worldStates.find((state) => state.world_slug === world.slug) ?? null;

  const adaptiveGuidance =
    ctx.isAuthenticated && intelligence?.learningProfile
      ? buildAdaptiveWorldGuidance({
          profile: intelligence.learningProfile,
          worldSlug: world.slug,
          progressRows: ctx.progressRows,
          worldState,
        })
      : null;

  return (
    <>
      <AppHeader
        isAuthenticated={ctx.isAuthenticated}
        profile={ctx.profile}
        activePath="worlds"
        completedLevelsCount={ctx.progressRows.length}
      />
      <main className="relative z-10 flex-1">
        <WorldMapView
          world={world}
          isAuthenticated={ctx.isAuthenticated}
          profile={ctx.profile}
          progressRows={ctx.progressRows}
          worldState={worldState}
          telemetryRows={ctx.telemetryRows}
          adaptiveGuidance={adaptiveGuidance}
        />
      </main>
    </>
  );
}

export default function WorldDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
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
            Loading World Map...
          </div>
        }
      >
        <WorldDetailContent params={params} />
      </Suspense>
    </div>
  );
}
