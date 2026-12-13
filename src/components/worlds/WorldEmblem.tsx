import type { WorldSlug } from "@/types/worlds";

interface WorldEmblemProps {
  slug: WorldSlug;
  size?: "md" | "lg";
}

function getShortGlyph(slug: WorldSlug): string {
  switch (slug) {
    case "html":
      return "<H/>";
    case "css":
      return "{ }";
    case "responsive-web-design":
      return "RWD";
    case "react":
      return "JSX";
    case "nodejs":
      return "NODE";
    case "typescript":
      return "TS";
    case "mysql":
      return "MySQL";
    case "postgresql":
      return "PG";
    case "mongodb":
      return "{DB}";
    case "oop":
      return "OOP";
    case "problem-solving":
      return "f(x)";
    case "git-github":
      return "GIT";
    case "ai":
      return "AI";
    case "machine-learning":
      return "ML";
    case "data-science":
      return "DATA";
    case "numpy":
      return "NP";
    case "pandas":
      return "PD";
    default:
      return "</>";
  }
}

export function WorldEmblem({ slug, size = "md" }: WorldEmblemProps) {
  const dim = size === "lg" ? "h-20 w-20" : "h-14 w-14";

  return (
    <div
      className={`relative flex ${dim} shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-[#070b1e] shadow-[0_0_28px_-8px_rgba(34,211,238,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]`}
    >
      {slug === "python" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <path d="M32 8L52 19.5V44.5L32 56L12 44.5V19.5L32 8Z" stroke="url(#py-grad)" strokeWidth="2.4" />
          <path d="M23 27C23 22 27 19 32 19C37 19 41 22 41 26C41 30 37 32 32 32C27 32 23 34 23 38C23 42 27 45 32 45C37 45 41 42 41 38" stroke="#22D3EE" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="29" cy="24" r="1.8" fill="#A855F7" />
          <circle cx="35" cy="40" r="1.8" fill="#22D3EE" />
          <defs>
            <linearGradient id="py-grad" x1="12" y1="8" x2="52" y2="56">
              <stop stopColor="#22D3EE" />
              <stop offset="1" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {slug === "java" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <path d="M32 9L50 17V33C50 44 41 52 32 55C23 52 14 44 14 33V17L32 9Z" stroke="url(#java-grad)" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 31H40V38C40 42.4 36.4 46 32 46C27.6 46 24 42.4 24 38V31Z" stroke="#C084FC" strokeWidth="2.2" />
          <path d="M28 24C28 21 31 20 31 17M36 24C36 21 39 20 39 17" stroke="#22D3EE" strokeWidth="2.2" strokeLinecap="round" />
          <defs>
            <linearGradient id="java-grad" x1="14" y1="9" x2="50" y2="55">
              <stop stopColor="#A855F7" />
              <stop offset="1" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {slug === "c" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <rect x="14" y="14" width="36" height="36" rx="8" stroke="url(#c-grad)" strokeWidth="2.4" />
          <path d="M24 14V8M32 14V8M40 14V8M24 56V50M32 56V50M40 56V50M14 24H8M14 32H8M14 40H8M56 24H50M56 32H50M56 40H50" stroke="#818CF8" strokeWidth="2" strokeLinecap="round" />
          <path d="M38 25C35.5 22.8 31 22.8 28 25.5C25 28.2 25 35.8 28 38.5C31 41.2 35.5 41.2 38 39" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
          <defs>
            <linearGradient id="c-grad" x1="14" y1="14" x2="50" y2="50">
              <stop stopColor="#818CF8" />
              <stop offset="1" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {slug === "cpp" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <path d="M32 8L53 20V44L32 56L11 44V20L32 8Z" stroke="url(#cpp-grad)" strokeWidth="2.4" />
          <path d="M27 25C24.5 23 20.5 23 18 25.6C15.5 28.2 15.5 35.8 18 38.4C20.5 41 24.5 41 27 39" stroke="#22D3EE" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M35 28V36M31 32H39M45 28V36M41 32H49" stroke="#C084FC" strokeWidth="2.3" strokeLinecap="round" />
          <defs>
            <linearGradient id="cpp-grad" x1="11" y1="8" x2="53" y2="56">
              <stop stopColor="#22D3EE" />
              <stop offset="1" stopColor="#C084FC" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {slug === "javascript" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <rect x="12" y="12" width="40" height="40" rx="10" stroke="url(#js-grad)" strokeWidth="2.4" />
          <path d="M36 22L26 34H34L29 45" stroke="#22D3EE" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="43" cy="22" r="2.2" fill="#A855F7" />
          <defs>
            <linearGradient id="js-grad" x1="12" y1="12" x2="52" y2="52">
              <stop stopColor="#22D3EE" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {slug === "web-development" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <rect x="10" y="13" width="44" height="38" rx="7" stroke="url(#web-grad)" strokeWidth="2.4" />
          <path d="M10 23H54" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="17" cy="18" r="1.6" fill="#22D3EE" />
          <circle cx="23" cy="18" r="1.6" fill="#A855F7" />
          <path d="M25 33L19 38L25 43M39 33L45 38L39 43M34 31L30 45" stroke="#2DD4BF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="web-grad" x1="10" y1="13" x2="54" y2="51">
              <stop stopColor="#2DD4BF" />
              <stop offset="1" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {slug === "sql" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <ellipse cx="32" cy="18" rx="18" ry="6.5" stroke="#2DD4BF" strokeWidth="2.3" />
          <path d="M14 18V32C14 35.6 22 38.5 32 38.5C42 38.5 50 35.6 50 32V18" stroke="#22D3EE" strokeWidth="2.3" />
          <path d="M14 32V46C14 49.6 22 52.5 32 52.5C42 52.5 50 49.6 50 46V32" stroke="#A855F7" strokeWidth="2.3" />
        </svg>
      )}

      {slug === "dsa" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <circle cx="32" cy="16" r="6" stroke="#22D3EE" strokeWidth="2.4" />
          <circle cx="16" cy="44" r="6" stroke="#A855F7" strokeWidth="2.4" />
          <circle cx="48" cy="44" r="6" stroke="#22D3EE" strokeWidth="2.4" />
          <path d="M28 21L19 39M36 21L45 39M22 44H42" stroke="url(#dsa-grad)" strokeWidth="2.2" strokeLinecap="round" />
          <defs>
            <linearGradient id="dsa-grad" x1="16" y1="16" x2="48" y2="44">
              <stop stopColor="#A855F7" />
              <stop offset="1" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {slug === "aiml" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10" aria-hidden="true">
          <circle cx="15" cy="22" r="4" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="15" cy="42" r="4" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="32" cy="16" r="4" stroke="#A855F7" strokeWidth="2" />
          <circle cx="32" cy="32" r="4.5" stroke="#2DD4BF" strokeWidth="2.2" />
          <circle cx="32" cy="48" r="4" stroke="#A855F7" strokeWidth="2" />
          <circle cx="49" cy="32" r="4.5" stroke="#22D3EE" strokeWidth="2.2" />
          <path d="M19 21L28 17M19 23L27.5 31M19 41L27.5 33M19 43L28 47M36 17L45 30M36.5 32H44.5M36 47L45 34" stroke="url(#aiml-grad)" strokeWidth="1.8" strokeLinecap="round" />
          <defs>
            <linearGradient id="aiml-grad" x1="15" y1="16" x2="49" y2="48">
              <stop stopColor="#22D3EE" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {![
        "python",
        "java",
        "c",
        "cpp",
        "javascript",
        "web-development",
        "sql",
        "dsa",
        "aiml",
      ].includes(slug) && (
        <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-purple-500/20 via-indigo-500/15 to-cyan-400/20">
          <span className="font-mono text-[11px] font-bold tracking-tight text-cyan-200">
            {getShortGlyph(slug)}
          </span>
        </div>
      )}
    </div>
  );
}
