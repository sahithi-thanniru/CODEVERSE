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
    <div className="relative flex min-h-screen flex-col bg-[#050816] text-slate-100">
      {/* Ambient glows & tactical grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_65%_50%_at_15%_10%,rgba(139,92,246,0.2),transparent_60%),radial-gradient(ellipse_55%_45%_at_85%_90%,rgba(34,211,238,0.15),transparent_60%)]"
      />
      <div className="bg-cyber-grid pointer-events-none fixed inset-0 opacity-35" />

      {/* Top navigation strip */}
      <header className="relative z-10 border-b border-white/10 bg-[#050816]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo size="sm" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#0b1128]/80 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/45 hover:text-cyan-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main centered auth card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="card-surface w-full max-w-[490px] rounded-3xl border border-white/12 p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {badge}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-purple-300/80">
              Season 01
            </span>
          </div>

          <h1 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {subtitle}
          </p>

          <div className="mt-6">{children}</div>
        </motion.div>
      </main>
    </div>
  );
}
