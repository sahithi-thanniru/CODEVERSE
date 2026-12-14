"use client";

import { motion } from "framer-motion";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface AuthShellProps {
  badge: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthShell({ badge, title, subtitle, children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--cv-bg)] text-[var(--cv-text)]">
      {/* Top navigation strip */}
      <header className="border-b border-[var(--cv-border)] bg-[var(--cv-surface)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo size="sm" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3.5 py-2 text-xs font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main centered auth card */}
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="w-full max-w-[490px] border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--cv-rose)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {badge}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--cv-muted)]">
              CODEVERSE
            </span>
          </div>

          <h1 className="mt-5 font-serif text-2xl font-normal tracking-tight text-[var(--cv-text)] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--cv-muted)]">
            {subtitle}
          </p>

          <div className="mt-6">{children}</div>
        </motion.div>
      </main>
    </div>
  );
}
