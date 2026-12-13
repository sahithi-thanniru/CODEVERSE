"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  Code2,
  Cpu,
  Flame,
  Layers,
  Shield,
  Swords,
} from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CODING_WORLDS, type CodingWorld } from "@/data/landing";

const WORLD_ICONS: Record<string, typeof Code2> = {
  python: Code2,
  java: Shield,
  "c-cpp": Cpu,
  javascript: Flame,
  "web-development": Layers,
  "artificial-intelligence": Bot,
};

const ACCENT_STYLES: Record<
  CodingWorld["accent"],
  {
    borderHover: string;
    iconBox: string;
    badge: string;
    glow: string;
  }
> = {
  cyan: {
    borderHover: "hover:border-cyan-400/50",
    iconBox: "border-cyan-400/35 bg-cyan-400/12 text-cyan-300",
    badge: "border-cyan-400/25 bg-cyan-400/10 text-cyan-200",
    glow: "group-hover:shadow-[0_24px_60px_-22px_rgba(34,211,238,0.45)]",
  },
  purple: {
    borderHover: "hover:border-purple-400/50",
    iconBox: "border-purple-400/35 bg-purple-500/15 text-purple-300",
    badge: "border-purple-400/25 bg-purple-500/12 text-purple-200",
    glow: "group-hover:shadow-[0_24px_60px_-22px_rgba(168,85,247,0.45)]",
  },
  indigo: {
    borderHover: "hover:border-indigo-400/50",
    iconBox: "border-indigo-400/35 bg-indigo-500/15 text-indigo-300",
    badge: "border-indigo-400/25 bg-indigo-500/12 text-indigo-200",
    glow: "group-hover:shadow-[0_24px_60px_-22px_rgba(129,140,248,0.45)]",
  },
  teal: {
    borderHover: "hover:border-teal-400/50",
    iconBox: "border-teal-400/35 bg-teal-400/12 text-teal-300",
    badge: "border-teal-400/25 bg-teal-400/10 text-teal-200",
    glow: "group-hover:shadow-[0_24px_60px_-22px_rgba(45,212,191,0.4)]",
  },
};

export function WorldsSection() {
  return (
    <section
      id="worlds"
      className="relative border-y border-white/10 bg-[#070c1f]/75 py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_0%,rgba(139,92,246,0.14),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Explore Coding Worlds"
          title="Choose Your Realm of Mastery"
          description="Six distinct programming worlds designed like playable campaigns—each featuring 50 level milestones, real code missions, and 10 boss encounters."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CODING_WORLDS.map((world, idx) => {
            const Icon = WORLD_ICONS[world.slug] ?? Code2;
            const styles = ACCENT_STYLES[world.accent];

            return (
              <motion.article
                key={world.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className={`card-surface group relative flex flex-col justify-between rounded-2xl border border-white/10 p-6 transition-all duration-300 hover:-translate-y-1 ${styles.borderHover} ${styles.glow}`}
              >
                <div>
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${styles.iconBox}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                          {world.realmName}
                        </p>
                        <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                          {world.name}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${styles.badge}`}
                    >
                      {world.difficulty}
                    </span>
                  </div>

                  <p className="mt-4 text-sm font-medium text-cyan-200/90">
                    {world.tagline}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300/90">
                    {world.description}
                  </p>

                  {/* Mini code terminal */}
                  <div className="mt-4 rounded-xl border border-white/8 bg-[#050918]/90 px-3.5 py-2.5 font-mono text-xs text-slate-200">
                    <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed text-cyan-200/95">
                      {world.codeSnippet}
                    </pre>
                  </div>

                  {/* Skill tags */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {world.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer bar */}
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="flex items-center gap-3 font-mono text-xs text-slate-400">
                    <span>{world.levels}</span>
                    <span aria-hidden="true">•</span>
                    <span className="inline-flex items-center gap-1 text-purple-300">
                      <Swords className="h-3.5 w-3.5" />
                      {world.bosses}
                    </span>
                  </div>

                  <Link
                    href="/worlds"
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-cyan-300 transition-colors hover:text-white"
                  >
                    Enter World
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
