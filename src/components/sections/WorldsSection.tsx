"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CODING_WORLDS } from "@/data/landing";

const REALM_LINK_MAP: Record<string, string> = {
  python: "/worlds/python",
  java: "/worlds/java",
  "c-cpp": "/worlds/c",
  javascript: "/worlds/javascript",
  "web-development": "/worlds/web-development",
  "artificial-intelligence": "/worlds/ai",
};

const WORLD_EDITORIAL_ART: Record<
  string,
  { tint: string; accent: string; secondary: string; badge: string }
> = {
  python: {
    tint: "#F3F7F5",
    accent: "#78968D",
    secondary: "#A77B83",
    badge: "Programming",
  },
  java: {
    tint: "#FBF6F7",
    accent: "#A77B83",
    secondary: "#78968D",
    badge: "Architecture",
  },
  "c-cpp": {
    tint: "#F8F7F4",
    accent: "#78968D",
    secondary: "#292929",
    badge: "Systems",
  },
  javascript: {
    tint: "#FBF6F7",
    accent: "#A77B83",
    secondary: "#78968D",
    badge: "Web Logic",
  },
  "web-development": {
    tint: "#F3F7F5",
    accent: "#78968D",
    secondary: "#A77B83",
    badge: "Frontend",
  },
  "artificial-intelligence": {
    tint: "#F8F7F4",
    accent: "#A77B83",
    secondary: "#78968D",
    badge: "Intelligence",
  },
};

export function WorldsSection() {
  return (
    <section
      id="worlds"
      className="border-b border-[var(--cv-border)] bg-[var(--cv-ivory)] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Featured Coding Worlds"
          title="Explore Our Signature Learning Realms"
          description="Six foundational worlds arranged like curated editorial editions—each offering Beginner, Intermediate, and Advanced stages."
        />

        {/* 3-Column Magazine Grid directly inspired by Chic Lifestyle */}
        <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {CODING_WORLDS.map((world, idx) => {
            const targetHref = REALM_LINK_MAP[world.slug] ?? "/worlds";
            const art = WORLD_EDITORIAL_ART[world.slug] ?? WORLD_EDITORIAL_ART.python;

            return (
              <motion.article
                key={world.slug}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
                className="group flex flex-col justify-between border border-[var(--cv-border)] bg-[var(--cv-surface)] transition-colors duration-200 hover:border-[var(--cv-border-strong)]"
              >
                <div>
                  {/* Rectangular magazine-style illustration frame */}
                  <Link
                    href={targetHref}
                    className="relative block h-48 overflow-hidden border-b border-[var(--cv-border)]"
                    style={{ backgroundColor: art.tint }}
                  >
                    <svg
                      viewBox="0 0 360 190"
                      className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                      fill="none"
                      aria-hidden="true"
                    >
                      <rect
                        x="28"
                        y="22"
                        width="304"
                        height="146"
                        fill="#FFFFFF"
                        stroke="#EAEAEA"
                      />
                      <circle cx="88" cy="72" r="30" fill={art.tint} />
                      <path
                        d="M52 142H308"
                        stroke="#EAEAEA"
                        strokeWidth="1"
                      />
                      <rect
                        x="56"
                        y="44"
                        width="72"
                        height="6"
                        fill={art.accent}
                        opacity="0.7"
                      />
                      <rect
                        x="56"
                        y="60"
                        width="136"
                        height="4"
                        fill="#292929"
                        opacity="0.75"
                      />
                      <rect
                        x="56"
                        y="72"
                        width="108"
                        height="4"
                        fill="#777777"
                        opacity="0.55"
                      />
                      <rect
                        x="56"
                        y="90"
                        width="248"
                        height="38"
                        fill="#F8F7F4"
                        stroke="#EAEAEA"
                      />
                      <line
                        x1="68"
                        y1="104"
                        x2="196"
                        y2="104"
                        stroke={art.secondary}
                        strokeWidth="2"
                      />
                      <line
                        x1="68"
                        y1="115"
                        x2="152"
                        y2="115"
                        stroke={art.accent}
                        strokeWidth="2"
                      />
                      <circle
                        cx="286"
                        cy="60"
                        r="14"
                        stroke={art.accent}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M281 60L285 64L292 56"
                        stroke={art.secondary}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Link>

                  {/* Centered magazine typography */}
                  <div className="px-6 pt-6 pb-5 text-center">
                    <p
                      className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                      style={{ color: art.accent }}
                    >
                      {art.badge} • {world.realmName}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl font-normal text-[var(--cv-text)]">
                      <Link
                        href={targetHref}
                        className="transition-colors hover:text-[var(--cv-rose)]"
                      >
                        {world.name}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--cv-muted)]">
                      {world.difficulty} • {world.levels} • {world.bosses}
                    </p>
                    <p className="mt-3.5 text-sm leading-relaxed text-[var(--cv-muted)]">
                      {world.description}
                    </p>
                  </div>
                </div>

                {/* Classic centered READ MORE / EXPLORE footer */}
                <div className="border-t border-[var(--cv-border)] px-6 py-4 text-center">
                  <Link
                    href={targetHref}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--cv-rose)] transition-colors hover:text-[var(--cv-text)]"
                  >
                    <span>Explore World</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/worlds"
            className="inline-flex items-center gap-2 border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
          >
            View All 26 Coding Worlds
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
