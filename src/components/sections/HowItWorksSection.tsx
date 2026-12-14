"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Brain,
  Code2,
  Compass,
  Globe2,
  ShieldCheck,
  Terminal,
  Trophy,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HOW_IT_WORKS_STEPS, type QuestStep } from "@/data/landing";

const STEP_ICONS: Record<QuestStep["iconName"], typeof UserCheck> = {
  user: UserCheck,
  globe: Globe2,
  terminal: Terminal,
  trophy: Trophy,
};

const POPULAR_PATHS = [
  {
    badge: "Programming",
    subtitle: "Python • Java • C & C++",
    description:
      "Build durable algorithmic fluency from core syntax and memory concepts to clean object-oriented design.",
    href: "/worlds/python",
    bgHex: "#F3F7F5",
    strokeHex: "#78968D",
  },
  {
    badge: "Web & Databases",
    subtitle: "HTML • CSS • React • SQL",
    description:
      "Craft responsive web interfaces, write typed React and Node.js systems, and master structured database queries.",
    href: "/worlds/web-development",
    bgHex: "#FBF6F7",
    strokeHex: "#A77B83",
  },
  {
    badge: "AI & Algorithms",
    subtitle: "DSA • Machine Learning • NumPy",
    description:
      "Progress from foundational data structures and complexity analysis into modern machine intelligence.",
    href: "/worlds/ai",
    bgHex: "#F8F7F4",
    strokeHex: "#78968D",
  },
];

const AI_PILLARS = [
  {
    icon: Brain,
    title: "AI Learning Intelligence",
    description:
      "Tracks concept accuracy, attempts, and hint usage to pinpoint areas ready for focused revision.",
  },
  {
    icon: Bot,
    title: "Personal AI Tutor",
    description:
      "Line-by-line explanations, progressive hints, and practice prompts anchored in CODEVERSE lessons.",
  },
  {
    icon: Code2,
    title: "In-Editor AI Mentor",
    description:
      "Reviews code quality, edge cases, and Big-O complexity directly inside your coding workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Adaptive Boss Challenges",
    description:
      "Tailored milestone assessments combining concepts from your recent chapters to confirm mastery.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b border-[var(--cv-border)] bg-[var(--cv-bg)] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Popular Learning Paths — Chic Lifestyle Bottom 3-Tile Inspired Showcase */}
        <SectionHeading
          eyebrow="Popular Learning Paths"
          title="Curated Tracks Across Computer Science"
          description="Choose a focused study path from fundamentals to advanced architecture, with progress saved independently per world."
        />

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {POPULAR_PATHS.map((path, index) => (
            <motion.div
              key={path.badge}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
            >
              <Link
                href={path.href}
                className="group block border border-[var(--cv-border)] bg-[var(--cv-surface)] transition-colors hover:border-[var(--cv-border-strong)]"
              >
                {/* Rectangular photo-inspired editorial backdrop + sharp centered white plaque */}
                <div
                  className="relative flex h-48 items-center justify-center border-b border-[var(--cv-border)] px-6"
                  style={{ backgroundColor: path.bgHex }}
                >
                  <svg
                    viewBox="0 0 320 180"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="72"
                      cy="46"
                      r="28"
                      stroke={path.strokeHex}
                      strokeWidth="1"
                    />
                    <circle
                      cx="260"
                      cy="132"
                      r="36"
                      stroke={path.strokeHex}
                      strokeWidth="1"
                    />
                    <line
                      x1="28"
                      y1="146"
                      x2="292"
                      y2="146"
                      stroke="#EAEAEA"
                      strokeWidth="1"
                    />
                  </svg>
                  <div className="relative z-10 border border-[var(--cv-border)] bg-[var(--cv-surface)] px-7 py-3 text-center transition-transform duration-200 group-hover:scale-[1.02]">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--cv-text)]">
                      {path.badge}
                    </span>
                  </div>
                </div>

                <div className="p-6 text-center">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--cv-sage)]">
                    {path.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--cv-muted)]">
                    {path.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--cv-rose)] group-hover:text-[var(--cv-text)]">
                    Begin Track
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Four-Step Learning Method */}
        <div className="mt-20 border-t border-[var(--cv-border)] pt-20">
          <SectionHeading
            eyebrow="How CODEVERSE Works"
            title="A Deliberate Path From Beginner to Mastery"
            description="Four clear steps guide you from selecting your character and language to clearing structured assessments."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step, index) => {
              const Icon = STEP_ICONS[step.iconName];
              return (
                <motion.article
                  key={step.stepNumber}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  className="flex flex-col border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6"
                >
                  <div className="flex items-center justify-between border-b border-[var(--cv-border)] pb-3">
                    <div className="flex h-9 w-9 items-center justify-center border border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-sage)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--cv-rose)]">
                      Step {step.stepNumber}
                    </span>
                  </div>

                  <span className="mt-4 inline-flex w-fit border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--cv-muted)]">
                    {step.tag}
                  </span>

                  <h3 className="mt-3 font-serif text-xl font-normal text-[var(--cv-text)]">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[var(--cv-muted)]">
                    {step.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* AI Learning Features Highlight */}
        <div className="mt-20 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--cv-border)] pb-6 md:flex-row md:items-end">
            <div>
              <p className="editorial-kicker">AI-Guided Study Companion</p>
              <h3 className="mt-2 font-serif text-2xl font-normal text-[var(--cv-text)] sm:text-3xl">
                Thoughtful Intelligence Built Into Every Mission
              </h3>
            </div>
            <Link
              href="/ai-tutor"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--cv-sage)] hover:text-[var(--cv-rose)]"
            >
              <Compass className="h-4 w-4" />
              Open AI Tutor Studio
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {AI_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5"
                >
                  <Icon className="h-5 w-5 text-[var(--cv-rose)]" />
                  <h4 className="mt-3 font-serif text-lg font-normal text-[var(--cv-text)]">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--cv-muted)]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
