import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { FOOTER_COLUMNS } from "@/data/landing";

export function Footer() {
  return (
    <footer className="border-t border-[var(--cv-border)] bg-[var(--cv-ivory)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6 lg:col-span-5">
            <BrandLogo size="md" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--cv-muted)]">
              A classic editorial coding curriculum uniting structured worlds,
              guided practice, AI tutoring, and milestone progression.
            </p>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--cv-rose)]">
              Edition I • 26 Programming Worlds
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6 lg:col-span-7 lg:justify-items-end">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="font-serif text-base font-medium tracking-wide text-[var(--cv-text)]">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-[var(--cv-muted)] transition-colors hover:text-[var(--cv-rose)]"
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

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--cv-border)] pt-8 text-xs text-[var(--cv-muted)] sm:flex-row">
          <p>© 2026 CODEVERSE. All rights reserved.</p>
          <p>
            Crafted for learners advancing from Beginner to Mastery.
          </p>
        </div>
      </div>
    </footer>
  );
}
