"use client";

import { motion } from "framer-motion";
import { Compass, Play, Sparkles } from "lucide-react";
import { ActionButton } from "@/components/ui/ActionButton";
import { HeroCharacterIllustration } from "@/components/ui/HeroCharacterIllustration";
import { HERO_TELEMETRY } from "@/data/landing";

export function HeroSection({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-white/10 pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      {/* Background atmospheric mesh & grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_18%_15%,rgba(139,92,246,0.22),transparent_65%),radial-gradient(ellipse_60%_50%_at_85%_20%,rgba(34,211,238,0.16),transparent_65%)]"
      />
      <div className="bg-cyber-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_85%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: headline, copy, CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/35 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-purple-200 shadow-[0_0_24px_-8px_rgba(168,85,247,0.65)]">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span>Season 01 • Gamified Coding Arena</span>
            </div>

            <h1 className="mt-6 font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
              YOUR CODING JOURNEY{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                STARTS HERE
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Learn programming through adventures, challenges and rewards.
              Start as a beginner. Become a coding champion.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <ActionButton
                href={isAuthenticated ? "/dashboard" : "/get-started"}
                variant="primary"
                size="lg"
              >
                <Play className="h-4 w-4 fill-current" />
                {isAuthenticated ? "Continue Adventure" : "Start Your Adventure"}
              </ActionButton>
              <ActionButton
                href={isAuthenticated ? "/worlds" : "#worlds"}
                variant="secondary"
                size="lg"
              >
                <Compass className="h-4 w-4 text-cyan-300" />
                Explore Worlds
              </ActionButton>
            </div>

            {/* Platform overview telemetry */}
            <dl className="mt-10 grid grid-cols-2 gap-3 border-t border-white/10 pt-7 sm:grid-cols-4">
              {HERO_TELEMETRY.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/8 bg-[#0b1128]/70 px-3.5 py-2.5"
                >
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-cyan-200 sm:text-base">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>

          {/* Right column: animated character & mission console */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <HeroCharacterIllustration />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
