"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Compass } from "lucide-react";
import { ActionButton } from "@/components/ui/ActionButton";
import { HeroCharacterIllustration } from "@/components/ui/HeroCharacterIllustration";

const EDITORIAL_METRICS = [
  { label: "Coding Worlds", value: "26 Realms" },
  { label: "Curriculum Depth", value: "150 Levels Each" },
  { label: "AI Guidance", value: "Tutor & Mentor" },
  { label: "Progression", value: "XP, Coins & Ranks" },
];

export function HeroSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  return (
    <section
      id="hero"
      className="border-b border-[var(--cv-border)] bg-[var(--cv-bg)] pt-12 pb-16 sm:pt-16 sm:pb-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left editorial introduction */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 border-b border-[var(--cv-rose)]/45 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--cv-rose)]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Modern Computer Science Curriculum</span>
            </div>

            <h1 className="mt-6 font-serif text-4xl font-normal tracking-tight text-[var(--cv-text)] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.14]">
              Your Coding Journey Starts Here
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--cv-muted)] sm:text-[17px]">
              Learn programming through structured tracks, calm editorial lessons,
              guided AI feedback, and meaningful milestone challenges. Start as
              a beginner and progress steadily to mastery.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <ActionButton
                href={isAuthenticated ? "/dashboard" : "/get-started"}
                variant="primary"
                size="lg"
              >
                {isAuthenticated ? "Continue Learning" : "Start Your Adventure"}
                <ArrowRight className="h-4 w-4" />
              </ActionButton>
              <ActionButton href="/worlds" variant="secondary" size="lg">
                <Compass className="h-4 w-4 text-[var(--cv-rose)]" />
                Explore Worlds
              </ActionButton>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-5 border-t border-[var(--cv-border)] pt-7 sm:grid-cols-4">
              {EDITORIAL_METRICS.map((item) => (
                <div key={item.label}>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--cv-muted)]">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-serif text-lg font-medium text-[var(--cv-text)]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>

          {/* Right sunlit editorial plate */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <HeroCharacterIllustration />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
