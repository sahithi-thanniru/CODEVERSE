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
  const dim = size === "lg" ? "h-16 w-16" : "h-12 w-12";

  return (
    <div
      className={`relative flex ${dim} shrink-0 items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)]`}
    >
      {slug === "python" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <path d="M32 8L52 19.5V44.5L32 56L12 44.5V19.5L32 8Z" stroke="#78968D" strokeWidth="1.9" />
          <path d="M23 27C23 22 27 19 32 19C37 19 41 22 41 26C41 30 37 32 32 32C27 32 23 34 23 38C23 42 27 45 32 45C37 45 41 42 41 38" stroke="#A77B83" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="29" cy="24" r="1.8" fill="#A77B83" />
          <circle cx="35" cy="40" r="1.8" fill="#78968D" />
        </svg>
      )}

      {slug === "java" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <path d="M32 9L50 17V33C50 44 41 52 32 55C23 52 14 44 14 33V17L32 9Z" stroke="#78968D" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M24 31H40V38C40 42.4 36.4 46 32 46C27.6 46 24 42.4 24 38V31Z" stroke="#A77B83" strokeWidth="1.9" />
          <path d="M28 24C28 21 31 20 31 17M36 24C36 21 39 20 39 17" stroke="#78968D" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}

      {slug === "c" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <rect x="14" y="14" width="36" height="36" rx="4" stroke="#78968D" strokeWidth="1.9" />
          <path d="M24 14V8M32 14V8M40 14V8M24 56V50M32 56V50M40 56V50M14 24H8M14 32H8M14 40H8M56 24H50M56 32H50M56 40H50" stroke="#A77B83" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M38 25C35.5 22.8 31 22.8 28 25.5C25 28.2 25 35.8 28 38.5C31 41.2 35.5 41.2 38 39" stroke="#292929" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      )}

      {slug === "cpp" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <path d="M32 8L53 20V44L32 56L11 44V20L32 8Z" stroke="#78968D" strokeWidth="1.9" />
          <path d="M27 25C24.5 23 20.5 23 18 25.6C15.5 28.2 15.5 35.8 18 38.4C20.5 41 24.5 41 27 39" stroke="#292929" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M35 28V36M31 32H39M45 28V36M41 32H49" stroke="#A77B83" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      {slug === "javascript" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <rect x="12" y="12" width="40" height="40" rx="4" stroke="#78968D" strokeWidth="1.9" />
          <path d="M36 22L26 34H34L29 45" stroke="#A77B83" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="43" cy="22" r="2.1" fill="#78968D" />
        </svg>
      )}

      {slug === "web-development" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <rect x="10" y="13" width="44" height="38" rx="4" stroke="#78968D" strokeWidth="1.9" />
          <path d="M10 23H54" stroke="#A77B83" strokeWidth="1.7" />
          <circle cx="17" cy="18" r="1.5" fill="#78968D" />
          <circle cx="23" cy="18" r="1.5" fill="#A77B83" />
          <path d="M25 33L19 38L25 43M39 33L45 38L39 43M34 31L30 45" stroke="#292929" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {slug === "sql" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <ellipse cx="32" cy="18" rx="18" ry="6.5" stroke="#78968D" strokeWidth="1.9" />
          <path d="M14 18V32C14 35.6 22 38.5 32 38.5C42 38.5 50 35.6 50 32V18" stroke="#A77B83" strokeWidth="1.9" />
          <path d="M14 32V46C14 49.6 22 52.5 32 52.5C42 52.5 50 49.6 50 46V32" stroke="#78968D" strokeWidth="1.9" />
        </svg>
      )}

      {slug === "dsa" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <circle cx="32" cy="16" r="6" stroke="#78968D" strokeWidth="1.9" />
          <circle cx="16" cy="44" r="6" stroke="#A77B83" strokeWidth="1.9" />
          <circle cx="48" cy="44" r="6" stroke="#78968D" strokeWidth="1.9" />
          <path d="M28 21L19 39M36 21L45 39M22 44H42" stroke="#A77B83" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}

      {slug === "aiml" && (
        <svg viewBox="0 0 64 64" fill="none" className="h-8 w-8" aria-hidden="true">
          <circle cx="15" cy="22" r="4" stroke="#78968D" strokeWidth="1.8" />
          <circle cx="15" cy="42" r="4" stroke="#78968D" strokeWidth="1.8" />
          <circle cx="32" cy="16" r="4" stroke="#A77B83" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="4.5" stroke="#292929" strokeWidth="1.8" />
          <circle cx="32" cy="48" r="4" stroke="#A77B83" strokeWidth="1.8" />
          <circle cx="49" cy="32" r="4.5" stroke="#78968D" strokeWidth="1.8" />
          <path d="M19 21L28 17M19 23L27.5 31M19 41L27.5 33M19 43L28 47M36 17L45 30M36.5 32H44.5M36 47L45 34" stroke="#A77B83" strokeWidth="1.6" strokeLinecap="round" />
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
        <div className="flex h-9 w-9 items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)]">
          <span className="font-mono text-[10px] font-semibold tracking-tight text-[var(--cv-sage)]">
            {getShortGlyph(slug)}
          </span>
        </div>
      )}
    </div>
  );
}
