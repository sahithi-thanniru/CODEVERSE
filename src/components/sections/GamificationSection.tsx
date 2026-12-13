"use client";

import { motion } from "framer-motion";
import {
  Award,
  Coins,
  Flag,
  Flame,
  Sparkles,
  Swords,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  GAMIFICATION_FEATURES,
  type GamificationFeature,
} from "@/data/landing";

const FEATURE_ICONS: Record<GamificationFeature["iconName"], typeof Swords> = {
  swords: Swords,
  flag: Flag,
  coins: Coins,
  sparkles: Sparkles,
  flame: Flame,
  award: Award,
};

const MILESTONE_RANKS = [
  { level: "LVL 01", label: "Initiate" },
  { level: "LVL 10", label: "Boss Gate I" },
  { level: "LVL 25", label: "Code Vanguard" },
  { level: "LVL 40", label: "Raid Architect" },
  { level: "LVL 50", label: "Universe Champion" },
];

export function GamificationSection() {
  return (
    <section id="gamification" className="relative py-20 sm:py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_85%_50%,rgba(34,211,238,0.1),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Rewards & Progression"
          title="Built Like a True Progression RPG"
          description="Every line of code powers your hero forward. Unlock milestones, conquer recurring boss raids, and collect rewards that celebrate real skill."
        />

        {/* Milestone Rank Track HUD */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="card-surface mt-12 rounded-2xl border border-white/10 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
              Campaign Progression Track
            </span>
            <span className="font-mono text-xs text-purple-200">
              Boss Encounters at Levels 10 • 20 • 30 • 40 • 50
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {MILESTONE_RANKS.map((rank, index) => (
              <div
                key={rank.level}
                className={`rounded-xl border px-3.5 py-3 ${
                  index === MILESTONE_RANKS.length - 1
                    ? "border-cyan-400/45 bg-gradient-to-br from-purple-500/20 to-cyan-500/20"
                    : "border-white/10 bg-[#070b1c]/85"
                }`}
              >
                <div className="font-mono text-[11px] font-bold text-cyan-300">
                  {rank.level}
                </div>
                <div className="mt-1 font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-white">
                  {rank.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 6 Core Gamification Cards */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GAMIFICATION_FEATURES.map((feature, index) => {
            const Icon = FEATURE_ICONS[feature.iconName];
            const isPurple = feature.accent === "purple";

            return (
              <motion.article
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className={`card-surface group rounded-2xl border border-white/10 p-6 transition-all duration-300 hover:-translate-y-1 ${
                  isPurple
                    ? "hover:border-purple-400/50 hover:shadow-[0_22px_55px_-22px_rgba(168,85,247,0.45)]"
                    : "hover:border-cyan-400/50 hover:shadow-[0_22px_55px_-22px_rgba(34,211,238,0.45)]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                      isPurple
                        ? "border-purple-400/35 bg-purple-500/15 text-purple-300"
                        : "border-cyan-400/35 bg-cyan-400/12 text-cyan-300"
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${
                      isPurple
                        ? "border-purple-400/30 bg-purple-500/10 text-purple-200"
                        : "border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
                    }`}
                  >
                    {feature.metric}
                  </span>
                </div>

                <h3 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  {feature.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-300/90">
                  {feature.description}
                </p>

                <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 font-mono text-xs text-slate-300">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isPurple ? "bg-purple-400" : "bg-cyan-400"
                    }`}
                  />
                  {feature.highlight}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
