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
    cls: "border-emerald-400/45 bg-emerald-500/15 text-emerald-200",
  },
  steady: {
    label: "Steady Accuracy",
    cls: "border-cyan-400/45 bg-cyan-500/15 text-cyan-200",
  },
  declining: {
    label: "Needs Review",
    cls: "border-amber-400/45 bg-amber-500/15 text-amber-200",
  },
  insufficient_data: {
    label: "Calibrating",
    cls: "border-slate-400/35 bg-slate-500/15 text-slate-300",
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

  // Phase 6 Rule-Based Verified Learning Achievements (never alters XP/coins/stars)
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
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.4, ease: "easeOut" }}
      className="card-surface relative mt-6 overflow-hidden rounded-3xl border border-purple-400/25 p-6 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_12%,rgba(168,85,247,0.14),transparent_48%),radial-gradient(circle_at_12%_88%,rgba(34,211,238,0.12),transparent_50%)]"
      />

      {/* Section Header */}
      <div className="relative z-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-200">
            <Brain className="h-3.5 w-3.5 text-purple-300" />
            AI Learning Intelligence
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-tight text-white">
            YOUR AI LEARNING INSIGHTS
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Live mastery analytics, statistical readiness estimates, revision queues, and quick access to AI Tutor &amp; Adaptive Bosses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${trendMeta.cls}`}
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
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/45 bg-cyan-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            <Bot className="h-3.5 w-3.5" />
            Open AI Tutor
          </Link>
          <Link
            href="/ai-tutor?tab=boss"
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-amber-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Swords className="h-3.5 w-3.5" />
            Adaptive Boss
          </Link>
        </div>
      </div>

      {/* Empty / Insufficient History Calibration View */}
      {!hasSufficientData ? (
        <div className="relative z-10 mt-6 grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-cyan-400/30 bg-[#060b1d]/90 p-6 lg:col-span-7">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                  Building Your Learning Baseline
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  We have not collected enough mission attempts yet to score individual concepts or estimate stage predictions. Complete a level or solve 3+ questions so CODEVERSE can measure your real strengths, speed, and pacing without guessing.
                </p>
                <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] text-slate-400">
                  <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1">
                    Declared Stage: {difficultyReadiness.declaredExperience}
                  </span>
                  <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1">
                    Daily Goal: {consistency.dailyGoalMinutes} min
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-purple-400/35 bg-gradient-to-br from-[#0e1435] to-[#080d22] p-6 lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-purple-300">
                Personalized Next Step
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                {recommendedNextTopic
                  ? `Start ${recommendedNextTopic.worldName}: Level ${recommendedNextTopic.targetLevelNumber ?? 1}`
                  : "Explore Your Selected Coding Worlds"}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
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
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110"
            >
              <span>Begin First Calibration</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="relative z-10 mt-6 space-y-6">
          {/* Row 1: Learning Mastery + Performance Analytics + Personalized Next Step */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Overall Mastery & Language Mastery Bars */}
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Learning Mastery
                </span>
                <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
                  {overview.masteryBand}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-[family-name:var(--font-space-grotesk)] text-4xl font-extrabold text-white">
                  {overview.overallMasteryScore}%
                </span>
                <span className="font-mono text-xs text-slate-400">
                  ({overview.overallAccuracyPct}% accuracy)
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={prefersReduced ? false : { width: 0 }}
                  animate={{ width: `${overview.overallMasteryScore}%` }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.7,
                    ease: "easeOut",
                  }}
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 via-indigo-400 to-cyan-400"
                />
              </div>

              {/* Language-wise Mastery Bars */}
              {languagesStudied.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                  <p className="font-mono text-[10px] font-bold uppercase text-slate-400">
                    Language Mastery
                  </p>
                  {languagesStudied.slice(0, 3).map((lang) => (
                    <div key={lang.worldSlug}>
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="truncate text-slate-200">
                          {lang.worldName}
                        </span>
                        <span className="text-cyan-300">
                          {lang.masteryScore}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-cyan-400"
                          style={{ width: `${lang.masteryScore}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Performance Analytics */}
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <BarChart3 className="h-3.5 w-3.5 text-purple-300" />
                  Performance Analytics
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-300">
                  <Flame className="h-3.5 w-3.5" />
                  {consistency.currentStreakDays}d Streak
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-xs">
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-2.5">
                  <p className="text-[10px] uppercase text-slate-400">
                    Consistency (14d)
                  </p>
                  <p className="mt-0.5 font-bold text-cyan-200">
                    {consistency.consistencyScore}% ({consistency.activeDaysLast14}d)
                  </p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-2.5">
                  <p className="text-[10px] uppercase text-slate-400">
                    Avg Attempts/Q
                  </p>
                  <p className="mt-0.5 font-bold text-purple-200">
                    {overview.avgAttemptsPerQuestion}x
                  </p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-2.5">
                  <p className="text-[10px] uppercase text-slate-400">
                    Hint Rate
                  </p>
                  <p className="mt-0.5 font-bold text-amber-200">
                    {overview.hintDependencyRate}/q
                  </p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-2.5">
                  <p className="text-[10px] uppercase text-slate-400">
                    Time Studied
                  </p>
                  <p className="mt-0.5 font-bold text-emerald-200">
                    {overview.totalStudyMinutes > 0
                      ? `${overview.totalStudyMinutes}m`
                      : overview.avgSolveTimeSeconds !== null
                        ? `${overview.avgSolveTimeSeconds}s/q`
                        : "Recorded"}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {recentActivity.improvementSummary}
              </p>
            </div>

            {/* Personalized Next Step & Roadmap Readiness */}
            <div className="flex flex-col justify-between rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-[#0e1538]/95 to-[#080c22]/95 p-5 lg:col-span-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  <Target className="h-3.5 w-3.5" />
                  Personalized Next Step
                </span>
                <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                  {recommendedNextTopic
                    ? `${recommendedNextTopic.worldName}: ${recommendedNextTopic.topic}`
                    : "Keep Advancing Your Journey"}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {recommendedNextTopic?.reason ??
                    "Continue solving levels to unlock tailored milestone guidance."}
                </p>

                {/* Statistical Difficulty Readiness Estimates */}
                <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
                  <p className="flex items-center gap-1 font-mono text-[10px] uppercase text-purple-200">
                    <Gauge className="h-3 w-3" />
                    Estimated Stage Readiness
                  </p>
                  {difficultyReadiness.stages.map((st) => (
                    <div
                      key={st.stage}
                      className="flex items-center justify-between font-mono text-[11px]"
                    >
                      <span className="text-slate-300">{st.stage}</span>
                      <span className="text-cyan-200">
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
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:brightness-110"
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
            {/* Strongest Concepts */}
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5">
              <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                Strongest Concepts
              </h3>

              {strongConcepts.length > 0 ? (
                <div className="mt-3.5 space-y-2.5">
                  {strongConcepts.slice(0, 4).map((concept) => (
                    <div
                      key={concept.key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/5 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {concept.topic}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {concept.worldName} • {concept.attempts} attempts
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-200">
                        {concept.accuracyPct}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  Solve at least 2 missions per topic with high accuracy to earn Strong Concept status.
                </p>
              )}
            </div>

            {/* Concepts to Improve / Predicted Revision */}
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5">
              <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                <RefreshCw className="h-4 w-4 text-amber-300" />
                Concepts to Improve
              </h3>

              {conceptsToImprove.length > 0 ? (
                <div className="mt-3.5 space-y-2.5">
                  {conceptsToImprove.map((concept) => (
                    <div
                      key={concept.key}
                      className="rounded-xl border border-amber-400/25 bg-amber-500/5 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-semibold text-white">
                          {concept.topic}
                        </p>
                        <span className="shrink-0 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-200">
                          {concept.accuracyPct}% acc
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">
                        {concept.revisionReasons[0] ??
                          `${concept.worldName} • Likely to benefit from revision`}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  No concepts currently flagged for revision. Single incorrect slips never penalize your concept rating.
                </p>
              )}
            </div>

            {/* Concept-Wise Progress Bars */}
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5">
              <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                <Activity className="h-4 w-4 text-cyan-300" />
                Concept Mastery Breakdown
              </h3>
              {conceptMetrics.length > 0 ? (
                <div className="mt-3.5 space-y-2.5">
                  {conceptMetrics.slice(0, 5).map((c) => (
                    <div key={c.key}>
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="truncate text-slate-200">
                          {c.topic}
                        </span>
                        <span className="shrink-0 text-purple-200">
                          {c.masteryScore}/100
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${
                            c.classification === "strong"
                              ? "bg-emerald-400"
                              : c.classification === "weak"
                                ? "bg-amber-400"
                                : "bg-cyan-400"
                          }`}
                          style={{ width: `${c.masteryScore}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  Concept mastery progress bars populate after completing topic missions.
                </p>
              )}
            </div>
          </div>

          {/* Row 3: Personalized Roadmap & Verified AI Learning Achievements */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Revision & Practice Recommendations */}
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                  <Compass className="h-4 w-4 text-cyan-300" />
                  Personalized Roadmap &amp; Revision Queue
                </h3>
              </div>

              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                {recommendedActivities.slice(0, 4).map((rec) => (
                  <Link
                    key={rec.id}
                    href={buildActivityHref(
                      rec.worldSlug,
                      rec.targetLevelNumber,
                      rec.activityType
                    )}
                    className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0a1026]/90 p-3.5 transition-colors hover:border-cyan-400/45 hover:bg-[#0d1533]"
                  >
                    <div>
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          rec.priority === "high"
                            ? "border-purple-400/45 bg-purple-500/15 text-purple-200"
                            : "border-cyan-400/35 bg-cyan-500/10 text-cyan-200"
                        }`}
                      >
                        {rec.worldName}
                      </span>
                      <p className="mt-2 text-xs font-bold text-white group-hover:text-cyan-200">
                        {rec.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {rec.whyRecommended}
                      </p>
                    </div>
                    <span className="mt-2.5 inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-cyan-300">
                      Open Activity <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Verified Learning Achievements */}
            <div className="rounded-2xl border border-white/10 bg-[#060b1d]/90 p-5 lg:col-span-5">
              <h3 className="flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                <Award className="h-4 w-4 text-amber-300" />
                Learning &amp; Mastery Milestones
              </h3>
              <div className="mt-3.5 space-y-2">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 ${
                      ach.unlocked
                        ? "border-cyan-400/35 bg-cyan-500/10"
                        : "border-white/8 bg-white/[0.02] opacity-65"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">
                        {ach.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {ach.description}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                        ach.unlocked
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-white/5 text-slate-400"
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

      {/* Privacy & Methodology Transparency Footer */}
      <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
          Private to your account • Statistical readiness estimates are data-backed heuristics (never guaranteed outcomes or synthetic analytics).
        </span>
        {migration007Pending && (
          <span className="font-mono text-[10px] text-amber-300/90">
            Run migration 007 in Supabase SQL Editor to enable solve-time &amp; attempt-history analytics.
          </span>
        )}
      </div>
    </motion.section>
  );
}
