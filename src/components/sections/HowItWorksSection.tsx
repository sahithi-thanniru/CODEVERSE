"use client";

import { motion } from "framer-motion";
import { Globe2, Terminal, Trophy, UserCheck } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HOW_IT_WORKS_STEPS, type QuestStep } from "@/data/landing";

const STEP_ICONS: Record<QuestStep["iconName"], typeof UserCheck> = {
  user: UserCheck,
  globe: Globe2,
  terminal: Terminal,
  trophy: Trophy,
};

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-20 sm:py-24 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Quest Loop"
          title="How Your Adventure Works"
          description="Four clear stages take you from selecting your cyber-coder avatar to conquering boss raids and climbing the seasonal ranks."
        />

        <div className="relative mt-14">
          {/* Desktop connector rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-12 right-12 top-12 hidden h-px bg-gradient-to-r from-cyan-400/25 via-purple-400/45 to-cyan-400/25 lg:block"
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step, index) => {
              const Icon = STEP_ICONS[step.iconName];
              const isCyan = index % 2 === 0;

              return (
                <motion.article
                  key={step.stepNumber}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  className="card-surface group relative flex flex-col rounded-2xl border border-white/10 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border ${
                        isCyan
                          ? "border-cyan-400/35 bg-cyan-400/12 text-cyan-300 shadow-[0_0_24px_-6px_rgba(34,211,238,0.45)]"
                          : "border-purple-400/35 bg-purple-500/15 text-purple-300 shadow-[0_0_24px_-6px_rgba(168,85,247,0.45)]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold tracking-widest text-slate-500 group-hover:text-cyan-300 transition-colors">
                      STEP {step.stepNumber}
                    </span>
                  </div>

                  <span className="mt-5 inline-flex w-fit rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-slate-300">
                    {step.tag}
                  </span>

                  <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                    {step.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300/90">
                    {step.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
