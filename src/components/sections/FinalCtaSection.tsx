"use client";

import { motion } from "framer-motion";
import { Play, Sparkles } from "lucide-react";
import { ActionButton } from "@/components/ui/ActionButton";

export function FinalCtaSection({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  return (
    <section className="relative py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.48 }}
          className="relative overflow-hidden rounded-3xl border border-purple-400/30 bg-[#0b122c] px-6 py-14 text-center shadow-[0_32px_90px_-30px_rgba(139,92,246,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] sm:px-12 sm:py-20"
        >
          {/* Ambient dual-glow & grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(168,85,247,0.28),transparent_48%),radial-gradient(circle_at_80%_75%,rgba(34,211,238,0.24),transparent_48%)]"
          />
          <div className="bg-cyber-grid pointer-events-none absolute inset-0 opacity-40" />

          {/* Corner HUD brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-5 h-6 w-6 rounded-tl-lg border-l-2 border-t-2 border-cyan-400/60"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-5 top-5 h-6 w-6 rounded-tr-lg border-r-2 border-t-2 border-purple-400/60"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-5 h-6 w-6 rounded-bl-lg border-b-2 border-l-2 border-purple-400/60"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 right-5 h-6 w-6 rounded-br-lg border-b-2 border-r-2 border-cyan-400/60"
          />

          <div className="relative z-10 mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Portal Ready • New Adventurers Welcome
            </span>

            <h2 className="mt-6 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              READY TO ENTER THE CODING UNIVERSE?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Pick your character, launch into your first coding world, and
              start earning XP from mission one.
            </p>

            <div className="mt-9 flex justify-center">
              <ActionButton
                href={isAuthenticated ? "/worlds" : "/get-started"}
                variant="primary"
                size="lg"
              >
                <Play className="h-4 w-4 fill-current" />
                {isAuthenticated ? "ENTER CODING WORLDS" : "START PLAYING"}
              </ActionButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
