import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
}

export function BrandLogo({ href = "/", size = "md" }: BrandLogoProps) {
  const iconSize = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
    >
      <span
        className={`relative flex ${iconSize} items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/25 via-indigo-500/20 to-cyan-400/25 border border-purple-400/35 shadow-[0_0_20px_-4px_rgba(34,211,238,0.45)] transition-transform duration-300 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            d="M16 3L27 9.5V22.5L16 29L5 22.5V9.5L16 3Z"
            stroke="url(#codeverse-logo-grad)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 12.5L9 16L12.5 19.5M19.5 12.5L23 16L19.5 19.5M17.2 11L14.8 21"
            stroke="#E2E8F0"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient
              id="codeverse-logo-grad"
              x1="5"
              y1="3"
              x2="27"
              y2="29"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#22D3EE" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <span
        className={`font-[family-name:var(--font-space-grotesk)] ${textSize} font-bold tracking-[0.14em] text-white`}
      >
        CODE
        <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
          VERSE
        </span>
      </span>
    </Link>
  );
}
