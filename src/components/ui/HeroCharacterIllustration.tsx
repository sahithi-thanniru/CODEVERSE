"use client";

import { motion } from "framer-motion";
import { BookOpen, Feather } from "lucide-react";
import { useState } from "react";

interface EditorialPlate {
  id: string;
  label: string;
  category: string;
  title: string;
  code: string;
  outcome: string;
}

const EDITORIAL_PLATES: EditorialPlate[] = [
  {
    id: "python",
    label: "Python",
    category: "Programming Foundations",
    title: "Structured Logic & Functions",
    code: "def score_quest(xp):\n    return xp * 2",
    outcome: "+250 XP • Chapter I Complete",
  },
  {
    id: "js",
    label: "JavaScript",
    category: "Interactive Web",
    title: "Async Workflows & DOM",
    code: "const level = await loadLesson(10);",
    outcome: "+400 XP • Milestone Verified",
  },
  {
    id: "ai",
    label: "AI & ML",
    category: "Adaptive Intelligence",
    title: "Guided Concept Mastery",
    code: "tutor.explain(topic='Recursion')",
    outcome: "+600 XP • Assessment Cleared",
  },
];

export function HeroCharacterIllustration() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = EDITORIAL_PLATES[activeIndex];

  return (
    <div className="mx-auto w-full max-w-[520px] select-none">
      {/* Classic rectangular editorial showcase plate */}
      <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5 sm:p-7">
        {/* Top edition bar */}
        <div className="flex items-center justify-between border-b border-[var(--cv-border)] pb-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--cv-muted)]">
          <span className="inline-flex items-center gap-1.5 text-[var(--cv-rose)]">
            <Feather className="h-3.5 w-3.5" />
            Study Folio • No. 01
          </span>
          <span>14-Day Study Streak</span>
        </div>

        {/* Clean sunlit architectural study illustration */}
        <div className="relative my-5 flex h-[220px] items-center justify-center overflow-hidden border border-[var(--cv-border)] bg-[var(--cv-surface)] sm:h-[240px]">
          {/* Subtle botanical & architectural editorial SVG backdrop */}
          <svg
            viewBox="0 0 420 220"
            className="h-full w-full"
            fill="none"
            aria-label="Classic editorial study desk illustration"
          >
            <rect width="420" height="220" fill="#FFFFFF" />
            <rect x="24" y="20" width="372" height="180" fill="#F8F7F4" stroke="#EAEAEA" />

            {/* Soft botanical sage & dusty rose corner accents */}
            <circle cx="80" cy="64" r="34" fill="#F3F7F5" />
            <circle cx="344" cy="156" r="40" fill="#FBF6F7" />
            <path
              d="M66 96C66 72 82 54 102 48M80 98C80 80 90 66 104 60"
              stroke="#78968D"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M352 124C342 140 326 152 308 158M344 134C338 146 328 154 316 158"
              stroke="#A77B83"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Open editorial notebook in center */}
            <rect
              x="110"
              y="44"
              width="200"
              height="132"
              fill="#FFFFFF"
              stroke="#D6D6D6"
              strokeWidth="1.2"
            />
            <line x1="210" y1="44" x2="210" y2="176" stroke="#EAEAEA" strokeWidth="1.2" />

            {/* Left page typography lines */}
            <rect x="126" y="62" width="44" height="4" fill="#A77B83" />
            <rect x="126" y="76" width="68" height="3" fill="#292929" />
            <rect x="126" y="85" width="60" height="3" fill="#777777" />
            <rect x="126" y="94" width="64" height="3" fill="#777777" />
            <rect x="126" y="109" width="68" height="36" fill="#F8F7F4" stroke="#EAEAEA" />
            <line x1="134" y1="121" x2="174" y2="121" stroke="#78968D" strokeWidth="2" />
            <line x1="134" y1="131" x2="184" y2="131" stroke="#A77B83" strokeWidth="2" />

            {/* Right page clean code & bookmark ribbon */}
            <rect x="226" y="62" width="52" height="4" fill="#78968D" />
            <rect x="226" y="76" width="68" height="3" fill="#292929" />
            <rect x="226" y="85" width="54" height="3" fill="#777777" />
            <rect x="226" y="98" width="68" height="47" fill="#F8F7F4" stroke="#EAEAEA" />
            <circle cx="260" cy="121" r="13" stroke="#A77B83" strokeWidth="1.4" />
            <path
              d="M254 121L258.5 125.5L266.5 117.5"
              stroke="#78968D"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Minimal bookmark tag */}
            <path d="M292 44V68L285 62L278 68V44H292Z" fill="#A77B83" />
          </svg>
        </div>

        {/* Subject switcher tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cv-border)] pb-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--cv-rose)]">
            {active.category}
          </span>
          <div className="flex items-center gap-1">
            {EDITORIAL_PLATES.map((preset, index) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`cursor-pointer border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  index === activeIndex
                    ? "border-[var(--cv-sage)] bg-[var(--cv-sage)] text-white"
                    : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)] hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean excerpt */}
        <motion.div
          key={active.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="mt-4 bg-[var(--cv-surface)] p-4 border border-[var(--cv-border)]"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-base font-medium text-[var(--cv-text)]">
              {active.title}
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--cv-sage)]">
              <BookOpen className="h-3.5 w-3.5" />
              {active.outcome}
            </span>
          </div>
          <pre className="mt-2.5 overflow-x-auto border-t border-[var(--cv-border)] pt-2.5 font-mono text-xs leading-relaxed text-[var(--cv-muted)]">
            <code>{active.code}</code>
          </pre>
        </motion.div>
      </div>
    </div>
  );
}
