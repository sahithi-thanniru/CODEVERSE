"use client";

import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ConceptDiagram } from "@/components/visualizers/ConceptDiagram";
import type { RichExplanation } from "@/types/worlds";

interface AnimatedExplanationCardProps {
  explanation: RichExplanation;
  languageLabel: string;
}

export function AnimatedExplanationCard({
  explanation,
  languageLabel,
}: AnimatedExplanationCardProps) {
  const steps = explanation.animationSteps;
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const activeStep = steps[safeIdx];

  useEffect(() => {
    if (!playing || steps.length <= 1) return;
    const delay = Math.round(1400 / speed);
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delay);
    return () => window.clearInterval(id);
  }, [playing, speed, steps.length]);

  const handleRestart = () => {
    setPlaying(false);
    setStepIdx(0);
  };

  return (
    <div className="mt-4 space-y-4 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-4 text-left sm:p-5">
      {/* 1. Correct Answer & Why Correct */}
      <div className="border border-emerald-200 bg-emerald-50/80 p-3.5">
        <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Verified Correct Answer
        </p>
        <p className="mt-1 font-mono text-xs font-semibold text-[var(--cv-text)] sm:text-sm">
          {explanation.correctAnswer}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[var(--cv-text)]">
          <strong className="text-emerald-800">Why it is correct: </strong>
          {explanation.whyCorrect}
        </p>
      </div>

      {/* 2. Interactive Visual Concept Diagram + Play/Pause/Step/Speed Controls */}
      {activeStep && (
        <div className="space-y-3">
          <ConceptDiagram
            kind={explanation.diagramKind}
            step={activeStep}
            languageLabel={languageLabel}
          />

          <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-[var(--cv-text)]">
                Step {activeStep.stepNumber} of {steps.length}: {activeStep.title}
              </span>

              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((p) => Math.max(0, p - 1));
                  }}
                  disabled={safeIdx === 0}
                  aria-label="Previous explanation step"
                  className="cursor-pointer rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-1.5 text-[var(--cv-text)] hover:border-[var(--cv-rose)] disabled:opacity-40"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause animation" : "Play animation"}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-2.5 py-1 text-white hover:bg-[var(--cv-sage-hover)]"
                >
                  {playing ? (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((p) => Math.min(steps.length - 1, p + 1));
                  }}
                  disabled={safeIdx >= steps.length - 1}
                  aria-label="Next explanation step"
                  className="cursor-pointer rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-1.5 text-[var(--cv-text)] hover:border-[var(--cv-rose)] disabled:opacity-40"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Restart animation"
                  className="cursor-pointer rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-1.5 text-[var(--cv-text)] hover:border-[var(--cv-rose)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <select
                  aria-label="Animation speed"
                  value={speed}
                  onChange={(e) =>
                    setSpeed(Number(e.target.value) as 0.5 | 1 | 2)
                  }
                  className="rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-2 py-1 text-[11px] text-[var(--cv-text)]"
                >
                  <option value={0.5}>0.5x</option>
                  <option value={1}>1x</option>
                  <option value={2}>2x</option>
                </select>
              </div>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[var(--cv-muted)]">
              {activeStep.description}
            </p>
            {activeStep.highlightedCodeLine && (
              <pre className="mt-2 overflow-x-auto border border-slate-800 bg-[#161B26] px-3 py-1.5 font-mono text-[11px] text-slate-100">
                <code>{activeStep.highlightedCodeLine}</code>
              </pre>
            )}
          </div>
        </div>
      )}

      {/* 3. Why Other Options Are Incorrect */}
      {explanation.whyOthersIncorrect.length > 0 && (
        <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-3.5">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-700">
            <XCircle className="h-3.5 w-3.5" />
            Why Alternatives Fail
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-[var(--cv-muted)]">
            {explanation.whyOthersIncorrect.slice(0, 3).map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 4. Practical Working Example */}
      <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-3.5">
        <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
          <BookOpen className="h-3.5 w-3.5" />
          Practical Example — {explanation.practicalExample.title}
        </p>
        <pre className="mt-2 overflow-x-auto border border-slate-800 bg-[#161B26] p-3 font-mono text-xs text-slate-100">
          <code>{explanation.practicalExample.code}</code>
        </pre>
        <p className="mt-1.5 text-[11px] text-[var(--cv-muted)]">
          {explanation.practicalExample.caption}
        </p>
      </div>

      {/* 5. Key Concept & Common Beginner Mistake */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] p-3">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-sage)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
            Key Concept
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--cv-text)]">
            {explanation.conceptToRemember}
          </p>
        </div>

        <div className="border border-amber-200 bg-amber-50 p-3">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            Common Mistake
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-950">
            <Lightbulb className="mr-1 inline h-3 w-3 text-amber-700" />
            {explanation.commonMistake}
          </p>
        </div>
      </div>
    </div>
  );
}
