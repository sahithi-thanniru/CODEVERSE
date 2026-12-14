"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import { ActionButton } from "@/components/ui/ActionButton";

export function FinalCtaSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  return (
    <section className="bg-[var(--cv-bg)] py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35 }}
          className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-6 py-12 text-center sm:px-12 sm:py-16"
        >
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--cv-rose)]">
            <BookOpenCheck className="h-3.5 w-3.5" />
            Ready to Begin
          </span>

          <h2 className="mt-4 font-serif text-3xl font-normal tracking-tight text-[var(--cv-text)] sm:text-4xl">
            Ready to Enter the Coding Universe?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[var(--cv-muted)]">
            Choose your character, select a programming discipline, and build
            lasting fluency one mission at a time.
          </p>

          <div className="mt-8 flex justify-center">
            <ActionButton
              href={isAuthenticated ? "/worlds" : "/get-started"}
              variant="primary"
              size="lg"
            >
              {isAuthenticated ? "Enter Coding Worlds" : "Start Playing"}
              <ArrowRight className="h-4 w-4" />
            </ActionButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
