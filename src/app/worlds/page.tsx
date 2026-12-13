import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/worlds/AppHeader";
import { WorldExplorerGrid } from "@/components/worlds/WorldExplorerGrid";
import { getWorldsUserContext } from "@/lib/supabase/worlds";

export const metadata: Metadata = {
  title: "Coding Worlds Explorer — CODEVERSE",
  description:
    "Explore 24 coding worlds across Programming, Web Development, Databases, Computer Science, and Advanced Technology — each with Beginner, Intermediate, and Advanced stages.",
};

async function WorldsContent() {
  const ctx = await getWorldsUserContext();

  return (
    <>
      <AppHeader
        isAuthenticated={ctx.isAuthenticated}
        profile={ctx.profile}
        activePath="worlds"
        completedLevelsCount={ctx.progressRows.length}
      />
      <main className="relative z-10 flex-1">
        <WorldExplorerGrid
          isAuthenticated={ctx.isAuthenticated}
          profile={ctx.profile}
          progressRows={ctx.progressRows}
          worldStates={ctx.worldStates}
          progressTableReady={ctx.progressTableReady}
          curriculumMigrationReady={ctx.curriculumMigrationReady}
        />
      </main>
    </>
  );
}

export default function WorldsPage() {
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
            Loading Coding Worlds Explorer...
          </div>
        }
      >
        <WorldsContent />
      </Suspense>
    </div>
  );
}
