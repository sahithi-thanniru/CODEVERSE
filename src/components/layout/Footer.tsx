import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { FOOTER_COLUMNS } from "@/data/landing";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#040712]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6 lg:col-span-5">
            <BrandLogo size="md" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              A gamified coding education universe built to turn programming
              fundamentals into quests, boss challenges, and lasting mastery.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-purple-500/10 px-3 py-1 font-mono text-xs text-purple-200">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              Season 01 • Foundation Realms
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6 lg:col-span-7 lg:justify-items-end">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold uppercase tracking-wider text-white">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-slate-400 transition-colors hover:text-cyan-300"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 CODEVERSE. All rights reserved.</p>
          <p className="font-mono text-slate-500">
            Crafted for learners leveling up from Beginner to Champion.
          </p>
        </div>
      </div>
    </footer>
  );
}
