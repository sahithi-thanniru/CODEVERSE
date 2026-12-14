"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Brain,
  CheckCircle2,
  Compass,
  Flame,
  Gauge,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import type { StudentLearningProfile } from "@/lib/ai/learning-profile";

interface AILearningInsightsSectionProps {
  learningProfile: StudentLearningProfile | null;
  migration007Pending?: boolean;
}

const TREND_BADGE: Record<
  StudentLearningProfile["overview"]["accuracyTrend"],
  { label: string; cls: string }
> = {
  improving: {
    label: "Improving Trend",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  steady: {
    label: "Steady Accuracy",
    cls: "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]",
  },
  declining: {
    label: "Needs Review",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
  },
  insufficient_data: {
    label: "Calibrating",
    cls: "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)]",
  },
};

function buildActivityHref(
  worldSlug: string,
  targetLevelNumber?: number,
  activityType?: string
): string {
  if (activityType === "take_placement") {
    return `/worlds/${worldSlug}/placement`;
  }
  if (activityType === "attempt_challenge") {
    return `/ai-tutor?tab=boss&world=${worldSlug}`;
  }
  if (targetLevelNumber && targetLevelNumber >= 1) {
    return `/worlds/${worldSlug}/level/${targetLevelNumber}`;
  }
  return `/worlds/${worldSlug}`;
}

export function AILearningInsightsSection({
  learningProfile,
  migration007Pending = false,
}: AILearningInsightsSectionProps) {
  const prefersReduced = useReducedMotion();

  if (!learningProfile) {
    return null;
  }

  const {
    hasSufficientData,
    overview,
    recentActivity,
    assessments,
    consistency,
    strongConcepts,
    weakConcepts,
    revisionConcepts,
    conceptMetrics,
    difficultyReadiness,
    recommendedNextTopic,
    recommendedActivities,
    languagesStudied,
  } = learningProfile;

  const conceptsToImprove =
    weakConcepts.length > 0
      ? weakConcepts.slice(0, 4)
      : revisionConcepts.slice(0, 4);

  const trendMeta = TREND_BADGE[overview.accuracyTrend];

  const activeWorldsStudied = languagesStudied.filter(
    (l) => l.levelsCompleted > 0 || l.attempts > 0
  ).length;
  const achievements = [
    {
      id: "ach-precision",
      title: "Precision Solver",
      description: "Maintain >= 80% accuracy across 5+ attempts",
      unlocked:
        overview.totalQuestionsAttempted >= 5 &&
        overview.overallAccuracyPct >= 80,
    },
    {
      id: "ach-streak",
      title: "Consistency Spark",
      description: "Practice on 3+ active days or hold a 3-day streak",
      unlocked:
        consistency.currentStreakDays >= 3 || consistency.activeDaysTotal >= 3,
    },
    {
      id: "ach-chapter",
      title: "Assessment Conqueror",
      description: "Clear a Chapter Test or Stage Boss assessment",
      unlocked:
        assessments.chapterTestsCompleted + assessments.stageBossesCompleted >= 1,
    },
    {
      id: "ach-polyglot",
      title: "Polyglot Explorer",
      description: "Build active progress in 2+ Coding Worlds",
      unlocked: activeWorldsStudied >= 2,
    },
    {
      id: "ach-mastery",
      title: "Concept Builder",
      description: "Reach Strong status on 2+ programming concepts",
      unlocked: strongConcepts.length >= 2,
    },
  ];

  return (
    <motion.section
      aria-label="Your AI Learning Insights"
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.3, ease: "easeOut" }}
      className="mt-6 border border-[var(--cv-border)] bg-[var(--cv-surface)] p-6 sm:p-8"
    >
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--cv-border)] pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--cv-rose)]">
            <Brain className="h-3.5 w-3.5" />
            AI Learning Intelligence
          </span>
          <h2 className="mt-1.5 font-serif text-2xl font-normal tracking-tight text-[var(--cv-text)]">
            Your AI Learning Insights
          </h2>
          <p className="mt-1 text-xs text-[var(--cv-muted)]">
            Live mastery analytics, statistical readiness estimates, revision queues, and direct links to AI Tutor &amp; Adaptive Bosses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[11px] font-medium ${trendMeta.cls}`}
          >
            {overview.accuracyTrend === "improving" ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : overview.accuracyTrend === "declining" ? (
              <TrendingDown className="h-3.5 w-3.5" />
            ) : (
              <Activity className="h-3.5 w-3.5" />
            )}
            {trendMeta.label}
          </span>
          <Link
            href="/ai-tutor"
            className="inline-flex items-center gap-1.5 rounded-xs border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--cv-rose)] transition-colors hover:border-[var(--cv-rose)]"
          >
            <Bot className="h-3.5 w-3.5" />
            Open AI Tutor
          </Link>
          <Link
            href="/ai-tutor?tab=boss"
            className="inline-flex items-center gap-1.5 rounded-xs border border-amber-200 bg-amber-50 px-3 py-1.5 font-mono text-[11px] font-semibold text-amber-800 transition-colors hover:border-amber-300"
          >
            <Swords className="h-3.5 w-3.5" />
            Adaptive Boss
          </Link>
        </div>
      </div>

      {/* Empty / Insufficient History Calibration View */}
      {!hasSufficientData ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-6 lg:col-span-7">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-rose)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-normal text-[var(--cv-text)]">
                  Building Your Learning Baseline
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--cv-muted)]">
                  We have not collected enough mission attempts yet to score individual concepts or estimate stage predictions. Complete a level or solve 3+ questions so CODEVERSE can measure your real strengths, speed, and pacing without guessing.
                </p>
                <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] text-[var(--cv-muted)]">
                  <span className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-2.5 py-1">
                    Declared Stage: {difficultyReadiness.declaredExperience}
                  </span>
                  <span className="border border-[var(--cv-border)] bg-[var(--cv-surface)] px-2.5 py-1">
                    Daily Goal: {consistency.dailyGoalMinutes} min
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] p-6 lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-rose)]">
                Personalized Next Step
              </p>
              <h3 className="mt-2 font-serif text-lg font-normal text-[var(--cv-text)]">
                {recommendedNextTopic
                  ? `Start ${recommendedNextTopic.worldName}: Level ${recommendedNextTopic.targetLevelNumber ?? 1}`
                  : "Explore Your Selected Coding Worlds"}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--cv-muted)]">
                {recommendedNextTopic?.reason ??
                  "Pick one of your chosen languages to calibrate your AI learning profile."}
              </p>
            </div>

            <Link
              href={
                recommendedNextTopic
                  ? buildActivityHref(
                      recommendedNextTopic.worldSlug,
                      recommendedNextTopic.targetLevelNumber
                    )
                  : languagesStudied[0]
                    ? `/worlds/${languagesStudied[0].worldSlug}`
                    : "/worlds"
              }
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
            >
              <span>Begin First Calibration</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Row 1: Learning Mastery + Performance Analytics + Personalized Next Step */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Overall Mastery & Language Mastery Bars */}
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
                  Learning Mastery
                </span>
                <span className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--cv-rose)]">
                  {overview.masteryBand}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-serif text-4xl font-normal text-[var(--cv-text)]">
                  {overview.overallMasteryScore}%
                </span>
                <span className="font-mono text-xs text-[var(--cv-muted)]">
                  ({overview.overallAccuracyPct}% accuracy)
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden bg-[var(--cv-border)]">
                <motion.div
                  initial={prefersReduced ? false : { width: 0 }}
                  animate={{ width: `${overview.overallMasteryScore}%` }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.65,
                    ease: "easeOut",
                  }}
                  className="h-full bg-[var(--cv-rose)]"
                />
              </div>

              {languagesStudied.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-[var(--cv-border)] pt-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
                    Language Mastery
                  </p>
                  {languagesStudied.slice(0, 3).map((lang) => (
                    <div key={lang.worldSlug}>
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="truncate text-[var(--cv-text)]">
                          {lang.worldName}
                        </span>
                        <span className="font-semibold text-[var(--cv-sage)]">
                          {lang.masteryScore}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden bg-[var(--cv-border)]">
                        <div
                          className="h-full bg-[var(--cv-sage)]"
                          style={{ width: `${lang.masteryScore}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Performance Analytics */}
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-muted)]">
                  <BarChart3 className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
                  Performance Analytics
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-700">
                  <Flame className="h-3.5 w-3.5" />
                  {consistency.currentStreakDays}d Streak
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-xs">
                <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-2.5">
                  <p className="text-[10px] uppercase text-[var(--cv-muted)]">
                    Consistency (14d)
                  </p>
                  <p className="mt-0.5 font-semibold text-[var(--cv-sage)]">
                    {consistency.consistencyScore}% ({consistency.activeDaysLast14}d)
                  </p>
                </div>
                <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-2.5">
                  <p className="text-[10px] uppercase text-[var(--cv-muted)]">
                    Avg Attempts/Q
                  </p>
                  <p className="mt-0.5 font-semibold text-[var(--cv-rose)]">
                    {overview.avgAttemptsPerQuestion}x
                  </p>
                </div>
                <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-2.5">
                  <p className="text-[10px] uppercase text-[var(--cv-muted)]">
                    Hint Rate
                  </p>
                  <p className="mt-0.5 font-semibold text-amber-700">
                    {overview.hintDependencyRate}/q
                  </p>
                </div>
                <div className="border border-[var(--cv-border)] bg-[var(--cv-surface)] p-2.5">
                  <p className="text-[10px] uppercase text-[var(--cv-muted)]">
                    Time Studied
                  </p>
                  <p className="mt-0.5 font-semibold text-emerald-700">
                    {overview.totalStudyMinutes > 0
                      ? `${overview.totalStudyMinutes}m`
                      : overview.avgSolveTimeSeconds !== null
                        ? `${overview.avgSolveTimeSeconds}s/q`
                        : "Recorded"}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--cv-muted)]">
                {recentActivity.improvementSummary}
              </p>
            </div>

            {/* Personalized Next Step & Roadmap Readiness */}
            <div className="flex flex-col justify-between border border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] p-5 lg:col-span-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--cv-sage)]">
                  <Target className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
                  Personalized Next Step
                </span>
                <h3 className="mt-2 font-serif text-lg font-normal text-[var(--cv-text)]">
                  {recommendedNextTopic
                    ? `${recommendedNextTopic.worldName}: ${recommendedNextTopic.topic}`
                    : "Keep Advancing Your Journey"}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--cv-muted)]">
                  {recommendedNextTopic?.reason ??
                    "Continue solving levels to unlock tailored milestone guidance."}
                </p>

                <div className="mt-3 space-y-1.5 border-t border-[var(--cv-border)] pt-3">
                  <p className="flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-[var(--cv-rose)]">
                    <Gauge className="h-3 w-3" />
                    Estimated Stage Readiness
                  </p>
                  {difficultyReadiness.stages.map((st) => (
                    <div
                      key={st.stage}
                      className="flex items-center justify-between font-mono text-[11px]"
                    >
                      <span className="text-[var(--cv-text)]">{st.stage}</span>
                      <span className="text-[var(--cv-sage)]">
                        {st.readinessScore}% • {st.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href={
                  recommendedNextTopic
                    ? buildActivityHref(
                        recommendedNextTopic.worldSlug,
                        recommendedNextTopic.targetLevelNumber
                      )
                    : "/worlds"
                }
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
              >
                <span>
                  {recommendedNextTopic?.targetLevelNumber
                    ? `Launch Level ${recommendedNextTopic.targetLevelNumber}`
                    : "Open World Map"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Row 2: Strongest Concepts, Concepts to Improve, & Concept-wise Bars */}
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5">
              <h3 className="flex items-center gap-2 font-serif text-lg font-normal text-[var(--cv-text)]">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                Strongest Concepts
              </h3>

              {strongConcepts.length > 0 ? (
                <div className="mt-3.5 space-y-2.5">
                  {strongConcepts.slice(0, 4).map((concept) => (
                    <div
                      key={concept.key}
                      className="flex items-center justify-between gap-3 border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--cv-text)]">
                          {concept.topic}
                        </p>
                        <p className="font-mono text-[11px] text-[var(--cv-muted)]">
                          {concept.worldName} • {concept.attempts} attempts
                        </p>
                      </div>
                      <span className="shrink-0 border border-emerald-200 bg-[var(--cv-surface)] px-2.5 py-1 font-mono text-xs font-semibold text-emerald-800">
                        {concept.accuracyPct}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-[var(--cv-muted)]">
                  Solve at least 2 missions per topic with high accuracy to earn Strong Concept status.
                </p>
              )}
            </div>

            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5">
              <h3 className="flex items-center gap-2 font-serif text-lg font-normal text-[var(--cv-text)]">
                <RefreshCw className="h-4 w-4 text-amber-700" />
                Recommended Topics to Revise
              </h3>

              {conceptsToImprove.length > 0 ? (
                <div className="mt-3.5 space-y-2.5">
                  {conceptsToImprove.map((concept) => (
                    <div
                      key={concept.key}
                      className="border border-amber-200 bg-amber-50/70 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-semibold text-[var(--cv-text)]">
                          {concept.topic}
                        </p>
                        <span className="shrink-0 border border-amber-200 bg-[var(--cv-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800">
                          {concept.accuracyPct}% acc
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--cv-muted)]">
                        {concept.revisionReasons[0] ??
                          `${concept.worldName} • Recommended for quick review`}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-[var(--cv-muted)]">
                  No concepts currently flagged for revision. Single incorrect slips never penalize your concept rating.
                </p>
              )}
            </div>

            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5">
              <h3 className="flex items-center gap-2 font-serif text-lg font-normal text-[var(--cv-text)]">
                <Activity className="h-4 w-4 text-[var(--cv-rose)]" />
                Concept Mastery Breakdown
              </h3>
              {conceptMetrics.length > 0 ? (
                <div className="mt-3.5 space-y-2.5">
                  {conceptMetrics.slice(0, 5).map((c) => (
                    <div key={c.key}>
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="truncate text-[var(--cv-text)]">
                          {c.topic}
                        </span>
                        <span className="shrink-0 text-[var(--cv-sage)]">
                          {c.masteryScore}/100
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden bg-[var(--cv-border)]">
                        <div
                          className={`h-full ${
                            c.classification === "strong"
                              ? "bg-emerald-600"
                              : c.classification === "weak"
                                ? "bg-amber-600"
                                : "bg-[var(--cv-rose)]"
                          }`}
                          style={{ width: `${c.masteryScore}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-[var(--cv-muted)]">
                  Concept mastery progress bars populate after completing topic missions.
                </p>
              )}
            </div>
          </div>

          {/* Row 3: Personalized Roadmap & Verified Achievements */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5 lg:col-span-7">
              <h3 className="flex items-center gap-2 font-serif text-lg font-normal text-[var(--cv-text)]">
                <Compass className="h-4 w-4 text-[var(--cv-rose)]" />
                Personalized Roadmap &amp; Revision Queue
              </h3>

              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                {recommendedActivities.slice(0, 4).map((rec) => (
                  <Link
                    key={rec.id}
                    href={buildActivityHref(
                      rec.worldSlug,
                      rec.targetLevelNumber,
                      rec.activityType
                    )}
                    className="group flex flex-col justify-between border border-[var(--cv-border)] bg-[var(--cv-surface)] p-3.5 transition-colors hover:border-[var(--cv-rose)]"
                  >
                    <div>
                      <span
                        className={`inline-block border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          rec.priority === "high"
                            ? "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                            : "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]"
                        }`}
                      >
                        {rec.worldName}
                      </span>
                      <p className="mt-2 text-xs font-semibold text-[var(--cv-text)] group-hover:text-[var(--cv-rose)]">
                        {rec.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[var(--cv-muted)]">
                        {rec.whyRecommended}
                      </p>
                    </div>
                    <span className="mt-2.5 inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--cv-sage)]">
                      Open Activity <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-5 lg:col-span-5">
              <h3 className="flex items-center gap-2 font-serif text-lg font-normal text-[var(--cv-text)]">
                <Award className="h-4 w-4 text-amber-700" />
                Recent Achievements &amp; Milestones
              </h3>
              <div className="mt-3.5 space-y-2">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className={`flex items-center justify-between gap-3 border px-3 py-2 ${
                      ach.unlocked
                        ? "border-[var(--cv-rose-border)] bg-[var(--cv-surface)]"
                        : "border-[var(--cv-border)] bg-[var(--cv-surface)] opacity-65"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--cv-text)]">
                        {ach.title}
                      </p>
                      <p className="truncate text-[11px] text-[var(--cv-muted)]">
                        {ach.description}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        ach.unlocked
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "bg-[var(--cv-ivory)] text-[var(--cv-muted)]"
                      }`}
                    >
                      {ach.unlocked ? "Unlocked" : "Locked"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cv-border)] pt-3.5 text-[11px] text-[var(--cv-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--cv-rose)]" />
          Private to your account • Statistical readiness estimates are data-backed heuristics (never synthetic analytics).
        </span>
        {migration007Pending && (
          <span className="font-mono text-[10px] text-amber-700">
            Run migration 007 in Supabase SQL Editor to enable solve-time &amp; attempt-history analytics.
          </span>
        )}
      </div>
    </motion.section>
  );
}
