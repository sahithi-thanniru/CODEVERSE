"use client";

import { Bot, Loader2, RotateCcw, Sparkles, X } from "lucide-react";
import {
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { analyzeCodeMentorAction } from "@/app/actions/ai/analyze-code";
import {
  EDITOR_THEME_STORAGE_KEY,
  PREFERENCES_SYNC_EVENT,
} from "@/components/ui/MotionProvider";
import type {
  CodeMentorAction,
  CodeMentorReview,
} from "@/lib/ai/code-review";
import { trackEvent } from "@/lib/analytics";
import type { EditorTheme } from "@/types/settings";

const EDITOR_THEME_STYLES: Record<
  EditorTheme,
  { shell: string; bar: string; gutter: string; border: string }
> = {
  "cyber-navy": {
    shell: "bg-[#040714]",
    bar: "bg-[#080d22]",
    gutter: "bg-[#060a1b]",
    border: "border-white/12",
  },
  "midnight-purple": {
    shell: "bg-[#09051a]",
    bar: "bg-[#130a2e]",
    gutter: "bg-[#0e0722]",
    border: "border-purple-400/25",
  },
  "matrix-cyan": {
    shell: "bg-[#030d14]",
    bar: "bg-[#061824]",
    gutter: "bg-[#04121b]",
    border: "border-cyan-400/25",
  },
  "high-contrast": {
    shell: "bg-[#000000]",
    bar: "bg-[#0a0a0a]",
    gutter: "bg-[#050505]",
    border: "border-cyan-300/45",
  },
};

function readStoredEditorTheme(): EditorTheme {
  if (typeof window === "undefined") return "cyber-navy";
  try {
    const val = window.localStorage.getItem(EDITOR_THEME_STORAGE_KEY) as EditorTheme | null;
    return val && val in EDITOR_THEME_STYLES ? val : "cyber-navy";
  } catch {
    return "cyber-navy";
  }
}

function subscribeEditorTheme(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener("storage", handler);
  window.addEventListener(PREFERENCES_SYNC_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(PREFERENCES_SYNC_EVENT, handler);
  };
}

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  starterCode: string;
  languageLabel: string;
  disabled?: boolean;
  enableAIMentor?: boolean;
}

const MENTOR_ACTION_OPTIONS: { id: CodeMentorAction; label: string }[] = [
  { id: "explain_code", label: "Explain Code" },
  { id: "find_bugs", label: "Find Bugs" },
  { id: "fix_suggestions", label: "Fix Hints" },
  { id: "optimize_code", label: "Optimize" },
  { id: "time_complexity", label: "Time O()" },
  { id: "space_complexity", label: "Space O()" },
  { id: "give_hint", label: "Give Hint" },
  { id: "alternative_solutions", label: "Alternatives" },
  { id: "improve_readability", label: "Readability" },
  { id: "explain_error", label: "Explain Error" },
];

const TOKEN_REGEX =
  /(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:def|return|if|elif|else|for|while|in|range|pass|try|except|finally|raise|class|public|private|static|void|int|double|boolean|String|List|Map|HashMap|Set|const|let|function|async|await|catch|throw|new|import|export|interface|implements|extends|super|this|self|typedef|struct|sizeof|malloc|free|printf|NULL|true|false|null|None)\b|\b\d+(?:\.\d+)?\b|<\/?[a-zA-Z0-9-]+>?)/gm;

function highlightLine(line: string, lineIndex: number): ReactNode[] {
  if (!line) return [" "];
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    let className = "text-slate-100";

    if (
      token.startsWith("//") ||
      token.startsWith("#") ||
      token.startsWith("/*") ||
      token.startsWith("<!--")
    ) {
      className = "text-slate-500 italic";
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith("`")
    ) {
      className = "text-emerald-300";
    } else if (token.startsWith("<")) {
      className = "text-cyan-300";
    } else if (/^\d/.test(token)) {
      className = "text-amber-300";
    } else {
      className = "text-purple-300 font-semibold";
    }

    nodes.push(
      <span key={`${lineIndex}-${match.index}`} className={className}>
        {token}
      </span>
    );
    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes;
}

export function CodeEditor({
  value,
  onChange,
  starterCode,
  languageLabel,
  disabled = false,
  enableAIMentor = true,
}: CodeEditorProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [mentorOpen, setMentorOpen] = useState(false);
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorError, setMentorError] = useState<string | null>(null);
  const [mentorErrorContext, setMentorErrorContext] = useState("");
  const [mentorReview, setMentorReview] = useState<CodeMentorReview | null>(null);

  const handleMentorAction = async (action: CodeMentorAction) => {
    setMentorOpen(true);
    setMentorLoading(true);
    setMentorError(null);
    try {
      const res = await analyzeCodeMentorAction({
        code: value,
        languageLabel,
        action,
        errorText: mentorErrorContext,
      });
      if (!res.ok && res.error) {
        setMentorError(res.error);
      } else {
        setMentorReview(res);
        if (res.ok) {
          trackEvent("ai_code_review_used", {
            programming_language: languageLabel,
            feature_name: action,
            success: true,
          });
        }
      }
    } catch {
      setMentorError("Unable to reach AI Coding Mentor right now.");
    } finally {
      setMentorLoading(false);
    }
  };
  const editorTheme = useSyncExternalStore<EditorTheme>(
    subscribeEditorTheme,
    readStoredEditorTheme,
    (): EditorTheme => "cyber-navy"
  );
  const themeStyle = EDITOR_THEME_STYLES[editorTheme];

  const lines = useMemo(() => value.split("\n"), [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue = value.slice(0, start) + "  " + value.slice(end);
      onChange(nextValue);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const syncScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (preRef.current) {
      preRef.current.scrollTop = e.currentTarget.scrollTop;
      preRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  return (
    <div className={`overflow-hidden rounded-2xl border ${themeStyle.border} ${themeStyle.shell}`}>
      {/* Editor toolbar */}
      <div className={`flex items-center justify-between border-b border-white/10 ${themeStyle.bar} px-4 py-2.5`}>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-purple-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400/80" />
          <span className="ml-1 font-mono text-xs font-semibold text-cyan-200">
            {languageLabel} Safe Sandbox Editor
          </span>
        </div>

        <div className="flex items-center gap-2">
          {enableAIMentor && (
            <button
              type="button"
              onClick={() => setMentorOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-purple-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <Bot className="h-3.5 w-3.5 text-cyan-300" />
              AI Mentor
            </button>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(starterCode)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-cyan-400/45 hover:text-cyan-200 disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Line numbers + synchronized syntax layer */}
      <div className="relative flex min-h-[220px] font-mono text-xs sm:text-[13px] leading-6">
        <div
          aria-hidden="true"
          className={`select-none border-r border-white/10 ${themeStyle.gutter} px-3 py-3 text-right text-slate-500`}
        >
          {lines.map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        <div className="relative flex-1 overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-3 font-mono text-xs sm:text-[13px] leading-6 text-slate-100"
          >
            {lines.map((line, idx) => (
              <div key={idx}>{highlightLine(line, idx)}</div>
            ))}
          </pre>

          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onScroll={syncScroll}
            disabled={disabled}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={`${languageLabel} code editor`}
            className="relative z-10 h-full min-h-[220px] w-full resize-y bg-transparent p-3 font-mono text-xs sm:text-[13px] leading-6 text-transparent caret-cyan-300 selection:bg-cyan-400/25 focus:outline-none"
          />
        </div>
      </div>

      {/* Phase 5: Integrated AI Coding Mentor Assistance Panel (never overwrites code) */}
      {enableAIMentor && mentorOpen && (
        <div className="border-t border-purple-400/25 bg-[#070c22]/95 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-200">
                AI Coding Mentor ({languageLabel})
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                Advisory • Your editor remains untouched
              </span>
            </div>
            <button
              type="button"
              aria-label="Close AI Mentor"
              onClick={() => setMentorOpen(false)}
              className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {MENTOR_ACTION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={mentorLoading}
                onClick={() => void handleMentorAction(opt.id)}
                className="cursor-pointer rounded-lg border border-cyan-400/25 bg-[#0b1330] px-2.5 py-1 font-mono text-[11px] font-medium text-cyan-100 transition-colors hover:border-cyan-300/60 hover:bg-cyan-500/15 disabled:opacity-50"
              >
                {opt.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={mentorErrorContext}
            onChange={(e) => setMentorErrorContext(e.target.value)}
            placeholder="Optional: paste compiler/runtime error text for 'Explain Error'..."
            className="mt-2.5 w-full rounded-lg border border-white/10 bg-[#050816] px-3 py-1.5 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
          />

          {mentorLoading && (
            <div className="mt-3 flex items-center gap-2 font-mono text-xs text-cyan-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Inspecting your {languageLabel} code...
            </div>
          )}

          {mentorError && (
            <p className="mt-3 rounded-lg border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {mentorError}
            </p>
          )}

          {mentorReview && !mentorLoading && (
            <div className="mt-3 space-y-2.5 rounded-xl border border-white/10 bg-[#050816]/90 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif text-sm font-normal text-white">
                  {mentorReview.headline}
                </p>
                <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 font-mono text-[10px] text-purple-200">
                  {mentorReview.source === "live-ai" ? "Live AI" : "Static Mentor"}
                </span>
              </div>

              <p className="leading-relaxed text-slate-200">
                {mentorReview.summary}
              </p>

              <p className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-amber-100">
                <strong className="font-mono text-amber-200">Hint First: </strong>
                {mentorReview.hintBeforeSolution}
              </p>

              {mentorReview.lineIssues.length > 0 && (
                <div className="space-y-1.5">
                  {mentorReview.lineIssues.map((iss, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-rose-400/25 bg-rose-500/8 px-2.5 py-2"
                    >
                      <p className="font-mono font-semibold text-rose-200">
                        {iss.lineNumber ? `Line ${iss.lineNumber}: ` : ""}
                        {iss.issue}
                      </p>
                      <p className="mt-0.5 text-slate-300">{iss.suggestion}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-white/8 bg-white/[0.02] p-2">
                  <span className="font-mono text-[10px] uppercase text-cyan-300">
                    Time Complexity
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {mentorReview.timeComplexityEstimate}
                  </p>
                </div>
                <div className="rounded-lg border border-white/8 bg-white/[0.02] p-2">
                  <span className="font-mono text-[10px] uppercase text-purple-300">
                    Space Complexity
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {mentorReview.spaceComplexityEstimate}
                  </p>
                </div>
              </div>

              {mentorReview.alternativeApproach && (
                <p className="text-[11px] text-cyan-100">
                  <strong className="font-mono">Alternative: </strong>
                  {mentorReview.alternativeApproach}
                </p>
              )}

              <p className="font-mono text-[10px] text-slate-500">
                {mentorReview.executionNotice}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
