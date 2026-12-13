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
    <div className="mt-4 space-y-4 rounded-2xl border border-cyan-400/25 bg-[#060b1d]/95 p-4 sm:p-5 text-left">
      {/* 1. Correct Answer & Why Correct */}
      <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5">
        <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Verified Correct Answer
        </p>
        <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-white">
          {explanation.correctAnswer}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-200">
          <strong className="text-emerald-200">Why it is correct: </strong>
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

          <div className="rounded-xl border border-white/10 bg-[#040714] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold text-cyan-300">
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
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:border-cyan-400/50 disabled:opacity-40 cursor-pointer"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause animation" : "Play animation"}
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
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
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:border-cyan-400/50 disabled:opacity-40 cursor-pointer"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Restart animation"
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:border-purple-400/50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <select
                  aria-label="Animation speed"
                  value={speed}
                  onChange={(e) =>
                    setSpeed(Number(e.target.value) as 0.5 | 1 | 2)
                  }
                  className="rounded-lg border border-white/12 bg-[#070b1e] px-2 py-1 text-[11px] text-slate-200"
                >
                  <option value={0.5}>0.5x</option>
                  <option value={1}>1x</option>
                  <option value={2}>2x</option>
                </select>
              </div>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {activeStep.description}
            </p>
            {activeStep.highlightedCodeLine && (
              <pre className="mt-2 overflow-x-auto rounded-lg border border-white/10 bg-[#070d20] px-3 py-1.5 font-mono text-[11px] text-cyan-200">
                <code>{activeStep.highlightedCodeLine}</code>
              </pre>
            )}
          </div>
        </div>
      )}

      {/* 3. Why Other Options Are Incorrect */}
      {explanation.whyOthersIncorrect.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-[#050816]/80 p-3.5">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-300">
            <XCircle className="h-3.5 w-3.5" />
            Why Alternatives Fail
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
            {explanation.whyOthersIncorrect.slice(0, 3).map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 4. Practical Working Example */}
      <div className="rounded-xl border border-white/10 bg-[#050816]/80 p-3.5">
        <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-purple-300">
          <BookOpen className="h-3.5 w-3.5" />
          Practical Example — {explanation.practicalExample.title}
        </p>
        <pre className="mt-2 overflow-x-auto rounded-lg border border-white/10 bg-[#030510] p-3 font-mono text-xs text-cyan-200">
          <code>{explanation.practicalExample.code}</code>
        </pre>
        <p className="mt-1.5 text-[11px] text-slate-400">
          {explanation.practicalExample.caption}
        </p>
      </div>

      {/* 5. Key Concept & Common Beginner Mistake */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/8 p-3">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            Key Concept
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-200">
            {explanation.conceptToRemember}
          </p>
        </div>

        <div className="rounded-xl border border-amber-400/25 bg-amber-500/8 p-3">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            Common Mistake
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-200">
            <Lightbulb className="mr-1 inline h-3 w-3 text-amber-300" />
            {explanation.commonMistake}
          </p>
        </div>
      </div>
    </div>
  );
}
