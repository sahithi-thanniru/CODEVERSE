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

const VARIANT_CLASSES: Record<NonNullable<ActionButtonProps["variant"]>, string> = {
  primary:
    "relative overflow-hidden bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white border border-cyan-300/35 shadow-[0_0_28px_-6px_rgba(34,211,238,0.55),inset_0_1px_0_rgba(255,255,255,0.28)] hover:shadow-[0_0_36px_-4px_rgba(168,85,247,0.7)] hover:brightness-110",
  secondary:
    "bg-[#0e1633]/90 text-slate-100 border border-purple-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-cyan-400/60 hover:bg-[#141f46] hover:text-cyan-200 hover:shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]",
  ghost:
    "bg-transparent text-slate-300 border border-slate-700/80 hover:border-purple-400/50 hover:text-white hover:bg-white/[0.04]",
};

const SIZE_CLASSES: Record<NonNullable<ActionButtonProps["size"]>, string> = {
  sm: "px-4 py-2 text-sm rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-xl",
  lg: "px-7 py-3.5 text-base rounded-xl",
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
      className={`inline-flex items-center justify-center gap-2 font-semibold tracking-wide transition-all duration-200 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </Link>
  );
}
