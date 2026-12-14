import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/worlds/AppHeader";
import { WorldExplorerGrid } from "@/components/worlds/WorldExplorerGrid";
import { getWorldsUserContext } from "@/lib/supabase/worlds";

export const metadata: Metadata = {
  title: "Explore Coding Worlds — CODEVERSE",
  description:
    "Explore 26 coding worlds across Programming, Web Development, Databases, Computer Science, and Advanced Technology — each with Beginner, Intermediate, and Advanced stages.",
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
    <div className="relative flex min-h-screen flex-col bg-[var(--cv-bg)] text-[var(--cv-text)]">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center font-mono text-sm text-[var(--cv-rose)]">
            Loading Coding Worlds Explorer...
          </div>
        }
      >
        <WorldsContent />
      </Suspense>
    </div>
  );
}
