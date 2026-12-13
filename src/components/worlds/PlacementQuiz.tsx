"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Loader2,
  Sparkles,
  Unlock,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import {
  submitPlacementAction,
  type SubmitPlacementResult,
} from "@/app/actions/worlds";
import { WorldEmblem } from "@/components/worlds/WorldEmblem";
import type { PlacementQuestion, WorldSlug } from "@/types/worlds";

interface PlacementQuizProps {
  worldSlug: WorldSlug;
  worldName: string;
  isAuthenticated: boolean;
  currentPlacementStage: string | null;
  questions: PlacementQuestion[];
}

export function PlacementQuiz({
  worldSlug,
  worldName,
  isAuthenticated,
  currentPlacementStage,
  questions,
}: PlacementQuizProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<SubmitPlacementResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === questions.length && questions.length > 0;

  const handleSubmit = () => {
    setErrorMessage(null);
    startTransition(async () => {
      const response = await submitPlacementAction({
        worldSlug,
        answers,
      });

      if (!response.ok) {
        setErrorMessage(
          response.error ?? "Unable to evaluate placement test right now."
        );
        return;
      }

      setResult(response);
    });
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/worlds/${worldSlug}`}
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#0b1128]/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {worldName}
        </Link>

        {currentPlacementStage && (
          <span className="rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3 py-1 font-mono text-xs text-emerald-200">
            Current Placement: {currentPlacementStage}
          </span>
        )}
      </div>

      {/* Header */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-surface rounded-3xl border border-white/12 p-6 sm:p-8"
      >
        <div className="flex items-start gap-4">
          <WorldEmblem slug={worldSlug} size="md" />
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">
              <Brain className="h-3.5 w-3.5" />
              Adaptive Skill Calibration
            </span>
            <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
              {worldName} Placement Test
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Answer {questions.length} diagnostic questions spanning Basic
              through Expert concepts. Passing unlocks your earned starting stage
              while keeping all Beginner lessons open to revisit anytime.
            </p>
          </div>
        </div>

        {!isAuthenticated && (
          <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            You are previewing as a guest.{" "}
            <Link href="/login" className="font-semibold underline">
              Sign in
            </Link>{" "}
            before submitting if you want your placement stage persisted to your
            profile.
          </p>
        )}
      </motion.section>

      {/* Result Card */}
      {result ? (
        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 rounded-3xl border border-cyan-400/40 bg-[#080f28] p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-emerald-300">
                <Unlock className="h-4 w-4" />
                Calibration Complete
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                Placed into {result.placedStage} Stage
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Score: {result.correctCount}/{result.totalQuestions} correct •
                Levels 1–{result.unlockedUpToLevel} are now unlocked for you.
              </p>
            </div>

            <Link
              href={`/worlds/${worldSlug}`}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.6)] hover:brightness-110"
            >
              <span>Open World Map</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {result.migrationPending && (
            <p className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              Evaluated cleanly! Run{" "}
              <code>supabase/migrations/003_scalable_curriculum_architecture.sql</code>{" "}
              to persist placement stages in PostgreSQL.
            </p>
          )}

          <div className="mt-6 space-y-3">
            {result.questionBreakdown.map((item, idx) => {
              const question = questions.find((q) => q.id === item.id);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 text-xs ${
                    item.isCorrect
                      ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-100"
                      : "border-rose-400/30 bg-rose-500/10 text-rose-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      {item.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-300" />
                      )}
                      Q{idx + 1} • Target: {item.targetStage}
                    </span>
                    <span>{item.isCorrect ? "Passed" : "Missed"}</span>
                  </div>
                  {question && (
                    <p className="mt-1.5 font-medium text-white">
                      {question.prompt}
                    </p>
                  )}
                  <p className="mt-1 text-slate-300">{item.explanation}</p>
                </div>
              );
            })}
          </div>
        </motion.section>
      ) : (
        /* Diagnostic Questions */
        <div className="mt-6 space-y-5">
          {questions.map((q, idx) => {
            const selected = answers[q.id];
            return (
              <section
                key={q.id}
                className="card-surface rounded-2xl border border-white/12 p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Question {idx + 1} of {questions.length}
                  </span>
                  <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-purple-200">
                    {q.targetStage} Tier
                  </span>
                </div>

                <h2 className="mt-2.5 text-base font-semibold text-white">
                  {q.prompt}
                </h2>

                {q.codeSnippet && (
                  <pre className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-[#050816] p-4 font-mono text-xs text-cyan-200">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                <div className="mt-4 grid gap-2.5">
                  {q.options.map((option, optIdx) => {
                    const isPicked = selected === optIdx;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer ${
                          isPicked
                            ? "border-cyan-400 bg-cyan-500/15 text-white shadow-[0_0_20px_-8px_rgba(34,211,238,0.6)]"
                            : "border-white/10 bg-[#060a1b]/80 text-slate-300 hover:border-purple-400/45 hover:text-white"
                        }`}
                      >
                        <span>{option}</span>
                        <span className="font-mono text-xs text-slate-400">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {errorMessage && (
            <p className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#070b1e] p-5">
            <p className="font-mono text-xs text-slate-300">
              Answered {answeredCount}/{questions.length} diagnostic prompts
            </p>

            <button
              type="button"
              disabled={!allAnswered || isPending}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Evaluating Placement...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Submit Placement Test
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
