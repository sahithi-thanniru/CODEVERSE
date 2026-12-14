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
          className="inline-flex items-center gap-2 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3.5 py-2 text-xs font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {worldName}
        </Link>

        {currentPlacementStage && (
          <span className="border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-medium text-emerald-800">
            Current Placement: {currentPlacementStage}
          </span>
        )}
      </div>

      {/* Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
      >
        <div className="flex items-start gap-4">
          <WorldEmblem slug={worldSlug} size="md" />
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--cv-rose)]">
              <Brain className="h-3.5 w-3.5" />
              Adaptive Skill Calibration
            </span>
            <h1 className="mt-1 font-serif text-2xl font-normal text-[var(--cv-text)] sm:text-3xl">
              {worldName} Placement Test
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--cv-muted)]">
              Answer {questions.length} diagnostic questions spanning Beginner
              through Advanced concepts. Passing unlocks your earned starting stage
              while keeping all Beginner lessons open to revisit anytime.
            </p>
          </div>
        </div>

        {!isAuthenticated && (
          <p className="mt-4 border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
            You are previewing as a guest.{" "}
            <Link href="/login" className="font-semibold underline">
              Sign in
            </Link>{" "}
            before submitting if you want your placement stage saved to your
            profile.
          </p>
        )}
      </motion.section>

      {/* Result Card */}
      {result ? (
        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--cv-border)] pb-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
                <Unlock className="h-4 w-4" />
                Calibration Complete
              </span>
              <h2 className="mt-1 font-serif text-2xl font-normal text-[var(--cv-text)]">
                Placed into {result.placedStage} Stage
              </h2>
              <p className="mt-1 text-sm text-[var(--cv-muted)]">
                Score: {result.correctCount}/{result.totalQuestions} correct •
                Levels 1–{result.unlockedUpToLevel} are now unlocked for you.
              </p>
            </div>

            <Link
              href={`/worlds/${worldSlug}`}
              className="inline-flex items-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[var(--cv-sage-hover)]"
            >
              <span>Open World Map</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {result.migrationPending && (
            <p className="mt-4 border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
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
                  className={`border p-4 text-xs ${
                    item.isCorrect
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-rose-200 bg-rose-50 text-rose-900"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      {item.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-700" />
                      )}
                      Q{idx + 1} • Target: {item.targetStage}
                    </span>
                    <span>{item.isCorrect ? "Passed" : "Missed"}</span>
                  </div>
                  {question && (
                    <p className="mt-1.5 font-medium text-[var(--cv-text)]">
                      {question.prompt}
                    </p>
                  )}
                  <p className="mt-1 text-[var(--cv-muted)]">{item.explanation}</p>
                </div>
              );
            })}
          </div>
        </motion.section>
      ) : (
        <div className="mt-6 space-y-5">
          {questions.map((q, idx) => {
            const selected = answers[q.id];
            return (
              <section
                key={q.id}
                className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
                    Question {idx + 1} of {questions.length}
                  </span>
                  <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--cv-rose)]">
                    {q.targetStage} Tier
                  </span>
                </div>

                <h2 className="mt-2.5 font-serif text-lg font-normal text-[var(--cv-text)]">
                  {q.prompt}
                </h2>

                {q.codeSnippet && (
                  <pre className="mt-3 overflow-x-auto border border-slate-800 bg-[#161B26] p-4 font-mono text-xs text-slate-100">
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
                        className={`flex cursor-pointer items-center justify-between rounded-xs border px-4 py-3 text-left text-sm transition-colors ${
                          isPicked
                            ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)] font-medium text-[var(--cv-text)]"
                            : "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-text)] hover:border-[var(--cv-rose)]"
                        }`}
                      >
                        <span>{option}</span>
                        <span className="font-mono text-xs text-[var(--cv-muted)]">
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
            <p className="border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5">
            <p className="font-mono text-xs text-[var(--cv-muted)]">
              Answered {answeredCount}/{questions.length} diagnostic prompts
            </p>

            <button
              type="button"
              disabled={!allAnswered || isPending}
              onClick={handleSubmit}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)] disabled:cursor-not-allowed disabled:opacity-45"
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
