import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/worlds/AppHeader";
import { PlacementQuiz } from "@/components/worlds/PlacementQuiz";
import { ALL_WORLDS_FOR_ROUTING, getWorldBySlug } from "@/data/worlds";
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
    return { title: "Placement Test Not Found — CODEVERSE" };
  }
  return {
    title: `${world.name} Placement Test — CODEVERSE`,
    description: `Calibrate your ${world.name} starting difficulty stage.`,
  };
}

async function PlacementContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const world = getWorldBySlug(slug);
  if (!world || !world.placementQuestions?.length) {
    notFound();
  }

  const ctx = await getWorldsUserContext();
  const worldState = ctx.worldStates.find((s) => s.world_slug === world.slug);

  return (
    <>
      <AppHeader
        isAuthenticated={ctx.isAuthenticated}
        profile={ctx.profile}
        activePath="worlds"
        completedLevelsCount={ctx.progressRows.length}
      />
      <main className="relative z-10 flex-1">
        <PlacementQuiz
          worldSlug={world.slug}
          worldName={world.name}
          isAuthenticated={ctx.isAuthenticated}
          currentPlacementStage={worldState?.placement_stage ?? null}
          questions={world.placementQuestions}
        />
      </main>
    </>
  );
}

export default function PlacementPage({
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
            Loading Placement Test...
          </div>
        }
      >
        <PlacementContent params={params} />
      </Suspense>
    </div>
  );
}
