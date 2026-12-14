import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
}

export function BrandLogo({ href = "/", size = "md" }: BrandLogoProps) {
  const textSize = size === "sm" ? "text-xl" : "text-2xl";

  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cv-rose)]"
    >
      <span
        className={`font-serif ${textSize} font-semibold italic tracking-[0.04em] text-[var(--cv-text)] transition-colors group-hover:text-[var(--cv-rose)]`}
      >
        Codeverse
      </span>
      <span className="hidden border-l border-[var(--cv-border)] pl-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--cv-muted)] min-[1400px]:inline-block">
        Journal &amp; Lab
      </span>
    </Link>
  );
}
