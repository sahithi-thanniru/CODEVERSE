import Link from "next/link";
import type { ReactNode } from "react";

interface ActionButtonProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
}

const VARIANT_CLASSES: Record<
  NonNullable<ActionButtonProps["variant"]>,
  string
> = {
  primary:
    "bg-[var(--cv-sage)] text-white border border-[var(--cv-sage)] hover:bg-[var(--cv-sage-hover)] hover:border-[var(--cv-sage-hover)]",
  secondary:
    "bg-[var(--cv-surface)] text-[var(--cv-text)] border border-[var(--cv-border-strong)] hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]",
  ghost:
    "bg-transparent text-[var(--cv-muted)] border border-transparent hover:text-[var(--cv-text)] hover:bg-[var(--cv-ivory)]",
};

const SIZE_CLASSES: Record<NonNullable<ActionButtonProps["size"]>, string> = {
  sm: "px-4 py-2 text-xs sm:text-[13px] rounded-xs",
  md: "px-5 py-2.5 text-xs sm:text-sm rounded-xs",
  lg: "px-7 py-3 text-xs sm:text-sm rounded-xs",
};

export function ActionButton({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
}: ActionButtonProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.12em] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cv-rose)] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </Link>
  );
}
