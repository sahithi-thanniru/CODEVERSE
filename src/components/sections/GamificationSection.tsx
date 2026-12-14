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
  { level: "LVL 25", label: "Vanguard" },
  { level: "LVL 40", label: "Architect" },
  { level: "LVL 50", label: "Champion" },
];

export function GamificationSection() {
  return (
    <section
      id="gamification"
      className="border-b border-[var(--cv-border)] bg-[var(--cv-ivory)] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Challenges & Recognition"
          title="Student Progress, Rewards & Milestones"
          description="Every solved exercise advances your character, preserves your study streak, and unlocks milestone distinctions grounded in real mastery."
        />

        {/* Milestone Rank Track */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35 }}
          className="mt-12 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cv-border)] pb-3.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--cv-text)]">
              Curriculum Milestone Track
            </span>
            <span className="font-mono text-xs text-[var(--cv-rose)]">
              Boss Challenges at Levels 10 • 20 • 30 • 40 • 50
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {MILESTONE_RANKS.map((rank, index) => (
              <div
                key={rank.level}
                className={`border px-3.5 py-3 ${
                  index === MILESTONE_RANKS.length - 1
                    ? "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)]"
                    : "border-[var(--cv-border)] bg-[var(--cv-ivory)]"
                }`}
              >
                <div className="font-mono text-[11px] font-medium text-[var(--cv-sage)]">
                  {rank.level}
                </div>
                <div className="mt-0.5 font-serif text-base font-normal text-[var(--cv-text)]">
                  {rank.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 6 Editorial Achievement & Challenge Cards */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GAMIFICATION_FEATURES.map((feature, index) => {
            const Icon = FEATURE_ICONS[feature.iconName];
            const isRose = feature.accent === "purple";

            return (
              <motion.article
                key={feature.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: index * 0.03 }}
                className="flex flex-col justify-between border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 transition-colors hover:border-[var(--cv-border-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center border ${
                        isRose
                          ? "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                          : "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3 py-0.5 font-mono text-[11px] font-medium text-[var(--cv-muted)]">
                      {feature.metric}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-xl font-normal text-[var(--cv-text)]">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[var(--cv-muted)]">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[var(--cv-border)] pt-4 font-mono text-[11px] text-[var(--cv-muted)]">
                  <span
                    className={`h-1.5 w-1.5 ${
                      isRose ? "bg-[var(--cv-rose)]" : "bg-[var(--cv-sage)]"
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
