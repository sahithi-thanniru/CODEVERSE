import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { MissionRunner } from "@/components/missions/MissionRunner";
import { AppHeader } from "@/components/worlds/AppHeader";
import {
  ALL_WORLDS_FOR_ROUTING,
  computeUnlockedUpToLevel,
  getCompletedLevelsSet,
  getLevelFromWorld,
  getWorldBySlug,
  isLevelUnlocked,
  isWorldUnlocked,
} from "@/data/worlds";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";
import { getWorldsUserContext } from "@/lib/supabase/worlds";

export function generateStaticParams() {
  return ALL_WORLDS_FOR_ROUTING.flatMap((world) =>
    world.levels.map((lvl) => ({
      slug: world.slug,
      level: String(lvl.levelNumber),
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; level: string }>;
}): Promise<Metadata> {
  const { slug, level } = await params;
  const world = getWorldBySlug(slug);
  const levelNum = Number(level);
  const levelDef = world ? getLevelFromWorld(world, levelNum) : null;

  if (!world || !levelDef) {
    return { title: "Level Not Found — CODEVERSE" };
  }
  return {
    title: `Level ${levelDef.levelNumber}: ${levelDef.title} — ${world.name}`,
    description: levelDef.subtitle,
  };
}

async function LevelArenaContent({
  params,
}: {
  params: Promise<{ slug: string; level: string }>;
}) {
  const { slug, level } = await params;
  const world = getWorldBySlug(slug);
  const levelNumber = Number(level);
  const levelDef =
    world && Number.isInteger(levelNumber)
      ? getLevelFromWorld(world, levelNumber)
      : null;

  if (!world || !levelDef) notFound();

  const ctx = await getWorldsUserContext();
  const worldUnlocked = isWorldUnlocked(
    world,
    ctx.profile?.xp ?? 0,
    ctx.profile?.experience_level
  );
  const completedSet = getCompletedLevelsSet(ctx.progressRows, world.slug);
  const worldState =
    ctx.worldStates.find((state) => state.world_slug === world.slug) ?? null;
  const unlockedUpToLevel = computeUnlockedUpToLevel(completedSet, worldState);
  const unlocked = isLevelUnlocked(
    levelDef.levelNumber,
    completedSet,
    worldUnlocked,
    unlockedUpToLevel
  );

  if (!unlocked) {
    redirect(`/worlds/${world.slug}`);
  }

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

  const nextPlayableLevel =
    world.levels.find(
      (l) => l.levelNumber > levelDef.levelNumber && !completedSet.has(l.levelNumber)
    ) ?? null;

  return (
    <>
      <AppHeader
        isAuthenticated={ctx.isAuthenticated}
        profile={ctx.profile}
        activePath="worlds"
        completedLevelsCount={ctx.progressRows.length}
      />
      <main className="relative z-10 flex flex-1 flex-col">
        <MissionRunner
          world={world}
          level={levelDef}
          isAuthenticated={ctx.isAuthenticated}
          alreadyCompleted={completedSet.has(levelDef.levelNumber)}
          playerAvatar={ctx.profile?.avatar ?? "neon-knight"}
          initialLearningProfile={
            ctx.isAuthenticated ? (intelligence?.learningProfile ?? null) : null
          }
          nextPlayableLevelNumber={nextPlayableLevel?.levelNumber ?? null}
        />
      </main>
    </>
  );
}

export default function WorldLevelPage({
  params,
}: {
  params: Promise<{ slug: string; level: string }>;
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
            Loading Mission Arena...
          </div>
        }
      >
        <LevelArenaContent params={params} />
      </Suspense>
    </div>
  );
}
