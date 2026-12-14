"use client";

import { motion } from "framer-motion";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  align?: "center" | "left";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  const alignment =
    align === "center"
      ? "mx-auto text-center items-center"
      : "text-left items-start";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`flex max-w-2xl flex-col gap-2.5 ${alignment}`}
    >
      <span className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--cv-rose)]">
        <span className="h-px w-6 bg-[var(--cv-rose)]/50" />
        {eyebrow}
        {align === "center" && (
          <span className="h-px w-6 bg-[var(--cv-rose)]/50" />
        )}
      </span>
      <h2 className="font-serif text-3xl font-normal tracking-tight text-[var(--cv-text)] sm:text-[2.25rem] sm:leading-[1.2]">
        {title}
      </h2>
      <p className="text-sm leading-relaxed text-[var(--cv-muted)] sm:text-[15px]">
        {description}
      </p>
    </motion.div>
  );
}
