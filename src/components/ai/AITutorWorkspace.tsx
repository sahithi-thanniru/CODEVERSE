"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  FlaskConical,
  Lightbulb,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  Swords,
  Terminal,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  generateAdaptiveBossAction,
  submitAdaptiveBossAttemptAction,
} from "@/app/actions/ai/boss-challenge";
import {
  evaluateDraftAnswerAction,
  generateQuestionDraftAction,
  submitQuestionDraftForReviewAction,
} from "@/app/actions/ai/generate-question";
import { askAITutorAction } from "@/app/actions/ai/tutor";
import { CodeEditor } from "@/components/missions/CodeEditor";
import { CODING_WORLDS_LIST, getWorldBySlug } from "@/data/worlds";
import type { AIProviderStatus } from "@/lib/ai/ai-provider";
import type {
  AdaptiveBossAnalysisReport,
  AdaptiveBossChallenge,
  AdaptiveBossFocusMode,
} from "@/lib/ai/boss-challenge-engine";
import type { StudentLearningProfile } from "@/lib/ai/learning-profile";
import type {
  GeneratedQuestionDraft,
  GeneratorQuestionCategory,
} from "@/lib/ai/question-generator";
import type {
  TutorConversationMessage,
  TutorIntent,
  TutorResponsePayload,
  TutorTeachingMode,
} from "@/lib/ai/tutor";
import type { EvaluationResult } from "@/lib/missions/safe-evaluator";
import type { DifficultyStage, WorldSlug } from "@/types/worlds";

export type AIStudioTab = "tutor" | "generator" | "boss";

export interface BossAttemptHistoryItem {
  id: string;
  world_slug: string;
  focus_mode: string;
  difficulty: string;
  concepts_tested: string[];
  passed: boolean;
  score: number;
  hints_used: number;
  elapsed_seconds: number;
  created_at: string;
}

interface AITutorWorkspaceProps {
  initialTab?: AIStudioTab;
  initialWorldSlug?: WorldSlug;
  learningProfile: StudentLearningProfile | null;
  providerStatus: AIProviderStatus;
  bossHistory: BossAttemptHistoryItem[];
  pendingDraftCount: number;
  migration008Pending: boolean;
}

const TUTOR_INTENTS: { id: TutorIntent; label: string }[] = [
  { id: "explain_concept", label: "Explain Concept" },
  { id: "debug_code", label: "Debug My Code" },
  { id: "give_hint", label: "Give Me a Hint" },
  { id: "real_world_examples", label: "Real-World Examples" },
  { id: "test_understanding", label: "Test Understanding" },
];

const TEACHING_MODES: { id: TutorTeachingMode; label: string }[] = [
  { id: "beginner", label: "Beginner Mode" },
  { id: "interview", label: "Interview Preparation" },
  { id: "practical", label: "Practical Developer Mode" },
  { id: "exam", label: "Exam Preparation" },
];

const GENERATOR_CATEGORIES: { id: GeneratorQuestionCategory; label: string }[] = [
  { id: "multiple_choice", label: "Multiple Choice" },
  { id: "predict_output", label: "Predict Output" },
  { id: "find_error", label: "Find the Error" },
  { id: "complete_code", label: "Complete Code" },
  { id: "debugging_challenge", label: "Debugging Challenge" },
  { id: "coding_problem", label: "Coding Problem" },
  { id: "real_world_task", label: "Real-World Task" },
  { id: "conceptual_question", label: "Conceptual Question" },
];

export function AITutorWorkspace({
  initialTab = "tutor",
  initialWorldSlug,
  learningProfile,
  providerStatus,
  bossHistory,
  pendingDraftCount,
  migration008Pending,
}: AITutorWorkspaceProps) {
  const prefersReduced = useReducedMotion();
  const defaultWorld: WorldSlug =
    initialWorldSlug ??
    learningProfile?.languagesStudied[0]?.worldSlug ??
    "python";

  const [activeTab, setActiveTab] = useState<AIStudioTab>(initialTab);

  // ---------------- TAB 1: PERSONAL AI TUTOR ----------------
  const [tutorWorld, setTutorWorld] = useState<WorldSlug>(defaultWorld);
  const [tutorChapter, setTutorChapter] = useState<number>(1);
  const [tutorMode, setTutorMode] = useState<TutorTeachingMode>("beginner");
  const [tutorIntent, setTutorIntent] = useState<TutorIntent>("explain_concept");
  const [tutorPrompt, setTutorPrompt] = useState("");
  const [tutorCode, setTutorCode] = useState("");
  const [tutorHintTier, setTutorHintTier] = useState<1 | 2 | 3>(1);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [tutorReply, setTutorReply] = useState<TutorResponsePayload | null>(
    null
  );
  const [conversation, setConversation] = useState<TutorConversationMessage[]>(
    []
  );
  const [checkChoice, setCheckChoice] = useState<number | undefined>(undefined);
  const [checkSubmitted, setCheckSubmitted] = useState(false);

  // ---------------- TAB 2: AI QUESTION GENERATOR ----------------
  const [genWorld, setGenWorld] = useState<WorldSlug>(defaultWorld);
  const [genDifficulty, setGenDifficulty] = useState<DifficultyStage>(
    learningProfile?.difficultyReadiness.currentRecommendedStage ?? "Beginner"
  );
  const [genCategory, setGenCategory] =
    useState<GeneratorQuestionCategory>("predict_output");
  const [genTopic, setGenTopic] = useState("");
  const [genSeed, setGenSeed] = useState(1);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [draft, setDraft] = useState<GeneratedQuestionDraft | null>(null);
  const [draftOpt, setDraftOpt] = useState<number | undefined>(undefined);
  const [draftLine, setDraftLine] = useState<number | undefined>(undefined);
  const [draftFix, setDraftFix] = useState<number | undefined>(undefined);
  const [draftBlank, setDraftBlank] = useState("");
  const [draftCode, setDraftCode] = useState("");
  const [draftEval, setDraftEval] = useState<EvaluationResult | null>(null);
  const [reviewSubmittedMsg, setReviewSubmittedMsg] = useState<string | null>(
    null
  );

  // ---------------- TAB 3: ADAPTIVE BOSS ARENA ----------------
  const [bossWorld, setBossWorld] = useState<WorldSlug>(defaultWorld);
  const [bossMode, setBossMode] = useState<AdaptiveBossFocusMode>(
    learningProfile?.weakConcepts.length ? "weak_topics" : "mixed_concepts"
  );
  const [bossDifficulty, setBossDifficulty] = useState<DifficultyStage>(
    learningProfile?.difficultyReadiness.currentRecommendedStage ?? "Beginner"
  );
  const [bossChallenge, setBossChallenge] =
    useState<AdaptiveBossChallenge | null>(null);
  const [bossCode, setBossCode] = useState("");
  const [bossHintsUsed, setBossHintsUsed] = useState(0);
  const [bossElapsedSec, setBossElapsedSec] = useState(0);
  const [bossLoading, setBossLoading] = useState(false);
  const [bossReport, setBossReport] =
    useState<AdaptiveBossAnalysisReport | null>(null);
  const [bossError, setBossError] = useState<string | null>(null);
  const [recentBosses, setRecentBosses] =
    useState<BossAttemptHistoryItem[]>(bossHistory);

  const selectedTutorWorldObj = useMemo(
    () => getWorldBySlug(tutorWorld) ?? CODING_WORLDS_LIST[0],
    [tutorWorld]
  );

  useEffect(() => {
    if (!bossChallenge || bossReport) return;
    const id = window.setInterval(() => {
      setBossElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [bossChallenge, bossReport]);

  const handleAskTutor = async (overridePrompt?: string) => {
    const promptToSend = (overridePrompt ?? tutorPrompt).trim();
    if (!promptToSend && !tutorCode.trim()) {
      setTutorError("Enter a question or paste a code snippet first.");
      return;
    }

    setTutorLoading(true);
    setTutorError(null);
    setCheckChoice(undefined);
    setCheckSubmitted(false);

    const nextHistory: TutorConversationMessage[] = [
      ...conversation,
      {
        role: "student" as const,
        content: promptToSend || `Inspect ${selectedTutorWorldObj.name} code`,
      },
    ].slice(-8);

    try {
      const res = await askAITutorAction({
        worldSlug: tutorWorld,
        chapterNumber: tutorChapter,
        intent: tutorIntent,
        teachingMode: tutorMode,
        prompt: promptToSend || "Debug and walk through this snippet.",
        submittedCode: tutorCode,
        hintTier: tutorHintTier,
        history: nextHistory,
      });

      if (!res.ok && res.error) {
        setTutorError(res.error);
      } else {
        setTutorReply(res);
        setConversation([
          ...nextHistory,
          { role: "tutor", content: res.reply },
        ]);
        if (tutorIntent === "give_hint" && tutorHintTier < 3) {
          setTutorHintTier((prev) => Math.min(3, prev + 1) as 1 | 2 | 3);
        }
        if (!overridePrompt) setTutorPrompt("");
      }
    } catch {
      setTutorError("Network error contacting AI Tutor.");
    } finally {
      setTutorLoading(false);
    }
  };

  const handleGenerateDraft = async () => {
    const nextSeed = genSeed + 1;
    setGenSeed(nextSeed);
    setGenLoading(true);
    setGenError(null);
    setDraftEval(null);
    setReviewSubmittedMsg(null);
    setDraftOpt(undefined);
    setDraftLine(undefined);
    setDraftFix(undefined);
    setDraftBlank("");

    try {
      const res = await generateQuestionDraftAction({
        worldSlug: genWorld,
        difficulty: genDifficulty,
        category: genCategory,
        topic: genTopic,
        seed: nextSeed,
      });
      if (!res.ok || !res.draft) {
        setGenError(res.error ?? "Question validation rejected this draft.");
      } else {
        setDraft(res.draft);
        setDraftCode(
          res.draft.mission.type === "coding_challenge"
            ? res.draft.mission.starterCode
            : ""
        );
      }
    } catch {
      setGenError("Unable to generate draft question right now.");
    } finally {
      setGenLoading(false);
    }
  };

  const handleCheckDraftAnswer = async () => {
    if (!draft) return;
    setGenError(null);
    const res = await evaluateDraftAnswerAction({
      mission: draft.mission,
      payload: {
        selectedOptionIndex: draftOpt,
        selectedLineNumber: draftLine,
        selectedFixIndex: draftFix,
        blankValues: draftBlank ? { b1: draftBlank } : {},
        code: draftCode,
      },
    });
    if (!res.ok || !res.result) {
      setGenError(res.error ?? "Could not evaluate draft answer.");
      return;
    }
    setDraftEval(res.result);
  };

  const handleSubmitDraftReview = async () => {
    if (!draft) return;
    const res = await submitQuestionDraftForReviewAction(draft);
    if (res.migrationPending) {
      setReviewSubmittedMsg(
        "Validated in-memory! Run supabase/migrations/008_ai_platform_tables.sql to save drafts into the database review queue."
      );
      return;
    }
    if (!res.ok) {
      setGenError(res.error ?? "Could not submit draft for review.");
      return;
    }
    setReviewSubmittedMsg(
      "Draft submitted to ai_generated_questions (status: pending_review). Permanent curriculum remains protected."
    );
  };

  const handleGenerateBoss = async () => {
    setBossLoading(true);
    setBossError(null);
    setBossReport(null);
    setBossHintsUsed(0);
    setBossElapsedSec(0);
    try {
      const res = await generateAdaptiveBossAction({
        worldSlug: bossWorld,
        focusMode: bossMode,
        difficulty: bossDifficulty,
      });
      if (!res.ok || !res.challenge) {
        setBossError(res.error ?? "Unable to generate adaptive boss.");
      } else {
        setBossChallenge(res.challenge);
        setBossCode(
          res.challenge.mission.type === "coding_challenge"
            ? res.challenge.mission.starterCode
            : ""
        );
      }
    } catch {
      setBossError("Network error building Adaptive Boss encounter.");
    } finally {
      setBossLoading(false);
    }
  };

  const handleStrikeBoss = async () => {
    if (!bossChallenge) return;
    setBossLoading(true);
    setBossError(null);
    try {
      const res = await submitAdaptiveBossAttemptAction({
        challenge: bossChallenge,
        submittedCode: bossCode,
        hintsUsed: bossHintsUsed,
        elapsedSeconds: bossElapsedSec,
      });
      if (!res.ok || !res.report) {
        setBossError(res.error ?? "Could not score Adaptive Boss submission.");
      } else {
        setBossReport(res.report);
        if (res.persisted) {
          setRecentBosses((prev) => [
            {
              id: bossChallenge.challengeRunId,
              world_slug: bossChallenge.worldSlug,
              focus_mode: bossChallenge.focusMode,
              difficulty: bossChallenge.difficulty,
              concepts_tested: bossChallenge.conceptsCombined,
              passed: res.report!.passed,
              score: res.report!.score,
              hints_used: res.report!.hintsUsed,
              elapsed_seconds: res.report!.elapsedSeconds,
              created_at: new Date().toISOString(),
            },
            ...prev.slice(0, 5),
          ]);
        }
      }
    } catch {
      setBossError("Network error grading Adaptive Boss attempt.");
    } finally {
      setBossLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Studio Hero Header + Provider Transparency Pill */}
      <motion.section
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.35 }}
        className="card-surface rounded-3xl border border-white/12 p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                <Bot className="h-3.5 w-3.5" />
                CODEVERSE AI Studio
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[11px] font-semibold ${
                  providerStatus.configured
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                    : "border-purple-400/40 bg-purple-500/15 text-purple-200"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {providerStatus.configured
                  ? `Live AI (${providerStatus.providerName})`
                  : "Curriculum-Grounded Fallback Mode"}
              </span>
            </div>
            <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
              Personal Coding Tutor, Question Validator &amp; Adaptive Bosses
            </h1>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              {providerStatus.configurationHint}
            </p>
          </div>

          {learningProfile && (
            <div className="shrink-0 rounded-2xl border border-white/10 bg-[#060b1d]/90 px-4 py-3 font-mono text-xs">
              <p className="text-[10px] uppercase text-slate-400">
                Active Learning Profile
              </p>
              <p className="mt-1 font-bold text-cyan-300">
                {learningProfile.overview.overallMasteryScore}% Mastery •{" "}
                {learningProfile.difficultyReadiness.currentRecommendedStage}
              </p>
              <p className="mt-0.5 text-[11px] text-purple-200">
                Weak Queue: {learningProfile.weakConcepts.length} • Strong:{" "}
                {learningProfile.strongConcepts.length}
              </p>
            </div>
          )}
        </div>

        {/* Studio Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
          {[
            { id: "tutor" as const, label: "AI Personal Tutor", icon: Bot },
            {
              id: "generator" as const,
              label: "AI Question Generator",
              icon: FlaskConical,
            },
            {
              id: "boss" as const,
              label: "Adaptive Boss Challenges",
              icon: Swords,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "border-cyan-400/60 bg-gradient-to-r from-purple-600/35 to-cyan-500/25 text-white shadow-[0_0_20px_-6px_rgba(34,211,238,0.5)]"
                    : "border-white/10 bg-[#060b1d]/80 text-slate-300 hover:border-purple-400/40 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 text-cyan-300" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </motion.section>

      {migration008Pending && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Note: Run <code>supabase/migrations/008_ai_platform_tables.sql</code>{" "}
            in Supabase SQL Editor to persist question review drafts &amp; adaptive boss history cleanly.
          </span>
        </div>
      )}

      {/* ==================== TAB 1: AI PERSONAL TUTOR ==================== */}
      {activeTab === "tutor" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="card-surface space-y-4 rounded-3xl border border-white/12 p-5 lg:col-span-4">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
              Tutor Context &amp; Mode
            </h2>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Coding World
              </label>
              <select
                value={tutorWorld}
                onChange={(e) => setTutorWorld(e.target.value as WorldSlug)}
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                {CODING_WORLDS_LIST.map((w) => (
                  <option key={w.slug} value={w.slug}>
                    {w.name} ({w.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Chapter Focus
              </label>
              <select
                value={tutorChapter}
                onChange={(e) => setTutorChapter(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                {[1, 2, 3, 4, 5].map((ch) => (
                  <option key={ch} value={ch}>
                    Chapter {ch}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Teaching Mode
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {TEACHING_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setTutorMode(m.id)}
                    className={`cursor-pointer rounded-xl border px-2.5 py-2 text-left font-mono text-[11px] font-semibold transition-colors ${
                      tutorMode === m.id
                        ? "border-purple-400/60 bg-purple-500/20 text-purple-100"
                        : "border-white/10 bg-[#060b1d] text-slate-300 hover:border-white/25"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Tutor Action
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {TUTOR_INTENTS.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => setTutorIntent(it.id)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium ${
                      tutorIntent === it.id
                        ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                        : "border-white/10 bg-[#060b1d] text-slate-300"
                    }`}
                  >
                    {it.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Optional Code to Debug / Explain Line-by-Line
              </label>
              <textarea
                rows={6}
                value={tutorCode}
                onChange={(e) => setTutorCode(e.target.value)}
                placeholder={`Paste ${selectedTutorWorldObj.name} code here...`}
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#040714] p-3 font-mono text-xs text-cyan-200 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Conversation & Explanation Column */}
          <div className="card-surface flex flex-col justify-between rounded-3xl border border-white/12 p-5 lg:col-span-8">
            <div className="space-y-4">
              {conversation.length > 0 && (
                <div className="max-h-56 space-y-2 overflow-y-auto rounded-2xl border border-white/8 bg-[#050816]/85 p-3">
                  {conversation.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl px-3 py-2 text-xs ${
                        msg.role === "student"
                          ? "ml-6 border border-cyan-400/25 bg-cyan-500/10 text-cyan-100"
                          : "mr-6 border border-purple-400/25 bg-purple-500/10 text-slate-200"
                      }`}
                    >
                      <span className="font-mono text-[10px] font-bold uppercase opacity-75">
                        {msg.role === "student" ? "You" : "AI Tutor"}:
                      </span>{" "}
                      {msg.content}
                    </div>
                  ))}
                </div>
              )}

              {tutorError && (
                <div className="rounded-xl border border-rose-400/35 bg-rose-500/12 px-4 py-3 text-xs text-rose-200">
                  {tutorError}
                </div>
              )}

              {tutorReply ? (
                <div className="space-y-4 rounded-2xl border border-cyan-400/25 bg-[#060b1d]/90 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-purple-300">
                        {tutorReply.personalizationNote}
                      </span>
                      <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                        {tutorReply.headline}
                      </h3>
                    </div>
                    <span className="rounded-full border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200">
                      {tutorReply.source === "live-ai"
                        ? "Live AI"
                        : "Verified Curriculum Tutor"}
                    </span>
                  </div>

                  {tutorReply.fallbackNotice && (
                    <p className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 font-mono text-[11px] text-amber-200">
                      {tutorReply.fallbackNotice}
                    </p>
                  )}

                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">
                    {tutorReply.reply}
                  </p>

                  {tutorReply.hints && (
                    <div className="space-y-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3">
                      {tutorReply.hints.map((h, i) => (
                        <p
                          key={i}
                          className="flex items-start gap-2 text-xs text-amber-100"
                        >
                          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                          <span>{h}</span>
                        </p>
                      ))}
                    </div>
                  )}

                  {tutorReply.diagnostics && tutorReply.diagnostics.length > 0 && (
                    <div className="space-y-2">
                      <p className="font-mono text-[11px] font-bold uppercase text-rose-300">
                        Code Inspection Findings
                      </p>
                      {tutorReply.diagnostics.map((d, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-rose-400/30 bg-rose-500/8 p-3 text-xs"
                        >
                          <p className="font-mono font-bold text-rose-200">
                            {d.lineNumber ? `Line ${d.lineNumber}: ` : ""}
                            {d.issue}
                          </p>
                          <p className="mt-1 text-slate-300">{d.whyItOccurs}</p>
                          <p className="mt-1 text-emerald-200">
                            Suggested Fix: {d.suggestedFix}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {tutorReply.lineByLineBreakdown && (
                    <div className="rounded-xl border border-white/10 bg-[#040714] p-3.5">
                      <p className="font-mono text-[11px] font-bold uppercase text-cyan-300">
                        Line-by-Line Explanation
                      </p>
                      <div className="mt-2 space-y-1.5 font-mono text-xs">
                        {tutorReply.lineByLineBreakdown.slice(0, 8).map((line) => (
                          <div
                            key={line.lineNumber}
                            className="grid gap-1 border-b border-white/5 pb-1.5 sm:grid-cols-12"
                          >
                            <code className="truncate text-cyan-200 sm:col-span-5">
                              {line.lineNumber}: {line.code}
                            </code>
                            <span className="text-slate-400 sm:col-span-7">
                              → {line.explanation}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {tutorReply.codeExample && (
                    <div className="rounded-xl border border-white/10 bg-[#040714] p-3.5">
                      <p className="font-mono text-xs font-bold text-purple-200">
                        Example: {tutorReply.codeExample.title}
                      </p>
                      <pre className="mt-2 overflow-x-auto font-mono text-xs text-cyan-200">
                        <code>{tutorReply.codeExample.code}</code>
                      </pre>
                      <p className="mt-1.5 text-xs text-slate-400">
                        {tutorReply.codeExample.caption}
                      </p>
                    </div>
                  )}

                  {tutorReply.realWorldUses && (
                    <div className="rounded-xl border border-purple-400/20 bg-purple-500/8 p-3">
                      <p className="font-mono text-[11px] font-bold uppercase text-purple-200">
                        Where Developers Apply This
                      </p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
                        {tutorReply.realWorldUses.map((u) => (
                          <li key={u}>{u}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {tutorReply.followUpQuestion && (
                    <div className="rounded-xl border border-cyan-400/35 bg-[#050816] p-4">
                      <p className="font-mono text-[11px] font-bold uppercase text-cyan-300">
                        Check Your Understanding
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-xs text-white sm:text-sm">
                        {tutorReply.followUpQuestion.prompt}
                      </p>
                      <div className="mt-3 grid gap-2">
                        {tutorReply.followUpQuestion.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setCheckChoice(idx);
                              setCheckSubmitted(false);
                            }}
                            className={`cursor-pointer rounded-xl border px-3 py-2 text-left text-xs ${
                              checkChoice === idx
                                ? "border-cyan-400 bg-cyan-500/15 text-white"
                                : "border-white/10 bg-[#0a1026] text-slate-300"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={checkChoice === undefined}
                          onClick={() => setCheckSubmitted(true)}
                          className="cursor-pointer rounded-xl border border-cyan-300/40 bg-cyan-500/20 px-3.5 py-1.5 font-mono text-xs font-semibold text-cyan-100 disabled:opacity-50"
                        >
                          Verify Answer
                        </button>
                        {checkSubmitted && checkChoice !== undefined && (
                          <span
                            className={`font-mono text-xs font-bold ${
                              checkChoice ===
                              tutorReply.followUpQuestion.correctIndex
                                ? "text-emerald-300"
                                : "text-amber-300"
                            }`}
                          >
                            {checkChoice ===
                            tutorReply.followUpQuestion.correctIndex
                              ? "Correct! "
                              : "Review: "}
                            {tutorReply.followUpQuestion.explanation}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Clickable Follow-Up Suggestions */}
                  <div className="flex flex-wrap gap-2">
                    {tutorReply.followUpSuggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void handleAskTutor(s)}
                        className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-cyan-200 hover:border-cyan-400/45"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#060b1d]/80 p-8 text-center">
                  <Sparkles className="mx-auto h-9 w-9 text-cyan-300" />
                  <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                    Ask Your AI Personal Tutor
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                    Choose your coding world, pick a teaching mode, and ask about loops, pointers, SQL joins, OOP, debugging, or test your understanding.
                  </p>
                </div>
              )}
            </div>

            {/* Prompt Bar */}
            <div className="mt-5 flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row">
              <input
                type="text"
                value={tutorPrompt}
                onChange={(e) => setTutorPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleAskTutor();
                  }
                }}
                placeholder={`Ask anything about ${selectedTutorWorldObj.name}...`}
                className="flex-1 rounded-xl border border-white/12 bg-[#060b1d] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                disabled={tutorLoading}
                onClick={() => void handleAskTutor()}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:brightness-110 disabled:opacity-60"
              >
                {tutorLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Ask Tutor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: AI QUESTION GENERATOR ==================== */}
      {activeTab === "generator" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="card-surface space-y-4 rounded-3xl border border-white/12 p-5 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                Question Lab Controls
              </h2>
              <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[10px] text-purple-200">
                Queue: {pendingDraftCount}
              </span>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Target World
              </label>
              <select
                value={genWorld}
                onChange={(e) => setGenWorld(e.target.value as WorldSlug)}
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 text-xs text-white"
              >
                {CODING_WORLDS_LIST.map((w) => (
                  <option key={w.slug} value={w.slug}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Difficulty Stage
              </label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(["Beginner", "Intermediate", "Advanced"] as DifficultyStage[]).map(
                  (d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setGenDifficulty(d)}
                      className={`cursor-pointer rounded-xl border px-2 py-2 font-mono text-[11px] font-semibold ${
                        genDifficulty === d
                          ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                          : "border-white/10 bg-[#060b1d] text-slate-300"
                      }`}
                    >
                      {d}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Question Type (All 8 Supported)
              </label>
              <select
                value={genCategory}
                onChange={(e) =>
                  setGenCategory(e.target.value as GeneratorQuestionCategory)
                }
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 text-xs text-white"
              >
                {GENERATOR_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Topic Override (Optional)
              </label>
              <input
                type="text"
                value={genTopic}
                onChange={(e) => setGenTopic(e.target.value)}
                placeholder="e.g. Loops, JOIN, Recursion..."
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
            </div>

            <button
              type="button"
              disabled={genLoading}
              onClick={() => void handleGenerateDraft()}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60"
            >
              {genLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FlaskConical className="h-4 w-4" />
              )}
              Generate &amp; Validate Question
            </button>
          </div>

          <div className="card-surface rounded-3xl border border-white/12 p-5 lg:col-span-8">
            {genError && (
              <div className="mb-4 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                {genError}
              </div>
            )}

            {draft ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase text-cyan-300">
                      {draft.worldName} • {draft.difficulty} • {draft.topic}
                    </span>
                    <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                      {draft.mission.title}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${
                      draft.validation.valid
                        ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                        : "border-rose-400/45 bg-rose-500/15 text-rose-200"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {draft.validation.valid
                      ? "Safe Validator Passed"
                      : "Rejected"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-[10px] sm:grid-cols-4">
                  <div className="rounded-lg border border-white/10 bg-[#060b1d] px-2.5 py-1.5 text-emerald-200">
                    Duplicate Check:{" "}
                    {draft.validation.isDuplicateOfCurriculum ? "FAIL" : "PASS"}
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#060b1d] px-2.5 py-1.5 text-emerald-200">
                    Ambiguity Check:{" "}
                    {draft.validation.isAmbiguous ? "FAIL" : "PASS"}
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#060b1d] px-2.5 py-1.5 text-emerald-200">
                    Solution Verified:{" "}
                    {draft.validation.expectedPassVerified ? "PASS" : "FAIL"}
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#060b1d] px-2.5 py-1.5 text-emerald-200">
                    Distractor Rejected:{" "}
                    {draft.validation.distractorFailVerified ? "PASS" : "FAIL"}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-200">
                  {draft.mission.prompt}
                </p>

                {(draft.mission.type === "multiple_choice" ||
                  draft.mission.type === "predict_output") && (
                  <>
                    {draft.mission.codeSnippet && (
                      <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#040714] p-3.5 font-mono text-xs text-cyan-200">
                        <code>{draft.mission.codeSnippet}</code>
                      </pre>
                    )}
                    <div className="grid gap-2">
                      {draft.mission.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setDraftOpt(idx);
                            setDraftEval(null);
                          }}
                          className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left font-mono text-xs ${
                            draftOpt === idx
                              ? "border-cyan-400 bg-cyan-500/15 text-white"
                              : "border-white/10 bg-[#060b1d] text-slate-300"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {draft.mission.type === "find_error" && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-white/10 bg-[#040714] p-3 font-mono text-xs">
                      {draft.mission.codeLines.map((ln, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setDraftLine(idx + 1);
                            setDraftEval(null);
                          }}
                          className={`block w-full cursor-pointer rounded px-2 py-1 text-left ${
                            draftLine === idx + 1
                              ? "bg-amber-500/20 text-amber-200"
                              : "text-cyan-200 hover:bg-white/5"
                          }`}
                        >
                          {idx + 1}: {ln}
                        </button>
                      ))}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {draft.mission.fixOptions.map((fx, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setDraftFix(idx);
                            setDraftEval(null);
                          }}
                          className={`cursor-pointer rounded-xl border px-3 py-2 text-left font-mono text-xs ${
                            draftFix === idx
                              ? "border-cyan-400 bg-cyan-500/15 text-white"
                              : "border-white/10 bg-[#060b1d] text-slate-300"
                          }`}
                        >
                          {fx}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {draft.mission.type === "complete_code" && (
                  <div className="space-y-3">
                    <pre className="rounded-xl border border-white/10 bg-[#040714] p-3 font-mono text-xs text-cyan-200">
                      <code>{draft.mission.codeTemplate}</code>
                    </pre>
                    <input
                      type="text"
                      value={draftBlank}
                      onChange={(e) => {
                        setDraftBlank(e.target.value);
                        setDraftEval(null);
                      }}
                      placeholder="Enter missing keyword for {{b1}}..."
                      className="w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                )}

                {draft.mission.type === "coding_challenge" && (
                  <CodeEditor
                    value={draftCode}
                    onChange={(v) => {
                      setDraftCode(v);
                      setDraftEval(null);
                    }}
                    starterCode={draft.mission.starterCode}
                    languageLabel={draft.mission.languageLabel}
                  />
                )}

                {draftEval && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs ${
                      draftEval.isCorrect
                        ? "border-emerald-400/40 bg-emerald-500/12 text-emerald-100"
                        : "border-rose-400/40 bg-rose-500/12 text-rose-100"
                    }`}
                  >
                    <p className="font-bold">{draftEval.headline}</p>
                    <p className="mt-1">{draftEval.feedback}</p>
                    <p className="mt-1.5 text-slate-300">
                      Explanation: {draftEval.explanation}
                    </p>
                  </div>
                )}

                {reviewSubmittedMsg && (
                  <p className="rounded-xl border border-cyan-400/35 bg-cyan-500/12 px-3.5 py-2.5 text-xs text-cyan-200">
                    {reviewSubmittedMsg}
                  </p>
                )}

                <div className="flex flex-wrap gap-3 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => void handleCheckDraftAnswer()}
                    className="cursor-pointer rounded-xl border border-cyan-400/45 bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30"
                  >
                    Test Draft Answer Safely
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSubmitDraftReview()}
                    className="cursor-pointer rounded-xl border border-purple-400/40 bg-purple-500/15 px-4 py-2 text-xs font-semibold text-purple-100 hover:bg-purple-500/25"
                  >
                    Submit to Curriculum Review Queue
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#060b1d]/80 p-8 text-center">
                <Terminal className="mx-auto h-9 w-9 text-purple-300" />
                <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                  Validated AI Question Generator
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                  Every generated draft passes duplicate, ambiguity, and safe-evaluator verification before appearing here and never auto-publishes into the permanent curriculum.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: ADAPTIVE BOSS ARENA ==================== */}
      {activeTab === "boss" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="card-surface space-y-4 rounded-3xl border border-white/12 p-5 lg:col-span-4">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
              Tailor Boss Encounter
            </h2>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Boss Focus Mode
              </label>
              <div className="mt-1.5 grid gap-1.5">
                {[
                  { id: "weak_topics" as const, label: "Weak-Topic Boss" },
                  {
                    id: "language_mastery" as const,
                    label: "Language Mastery Boss",
                  },
                  {
                    id: "mixed_concepts" as const,
                    label: "Mixed-Concept Cumulative Boss",
                  },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setBossMode(m.id)}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-left font-mono text-xs font-semibold ${
                      bossMode === m.id
                        ? "border-amber-400/60 bg-amber-500/15 text-amber-100"
                        : "border-white/10 bg-[#060b1d] text-slate-300"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                World
              </label>
              <select
                value={bossWorld}
                onChange={(e) => setBossWorld(e.target.value as WorldSlug)}
                className="mt-1 w-full rounded-xl border border-white/12 bg-[#060b1d] px-3 py-2 text-xs text-white"
              >
                {CODING_WORLDS_LIST.map((w) => (
                  <option key={w.slug} value={w.slug}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Difficulty Tier
              </label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(["Beginner", "Intermediate", "Advanced"] as DifficultyStage[]).map(
                  (d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setBossDifficulty(d)}
                      className={`cursor-pointer rounded-xl border px-2 py-2 font-mono text-[11px] font-semibold ${
                        bossDifficulty === d
                          ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                          : "border-white/10 bg-[#060b1d] text-slate-300"
                      }`}
                    >
                      {d}
                    </button>
                  )
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={bossLoading}
              onClick={() => void handleGenerateBoss()}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300/45 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 px-4 py-2.5 text-xs font-bold text-white hover:brightness-110 disabled:opacity-60"
            >
              {bossLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Swords className="h-4 w-4" />
              )}
              Summon Adaptive Boss
            </button>

            {recentBosses.length > 0 && (
              <div className="border-t border-white/10 pt-3">
                <p className="font-mono text-[10px] font-bold uppercase text-slate-400">
                  Recent Adaptive Boss Runs
                </p>
                <div className="mt-2 space-y-1.5">
                  {recentBosses.slice(0, 4).map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-lg border border-white/8 bg-[#060b1d] px-2.5 py-1.5 font-mono text-[11px]"
                    >
                      <span className="truncate text-slate-200">
                        {b.world_slug} ({b.difficulty})
                      </span>
                      <span
                        className={
                          b.passed ? "text-emerald-300" : "text-rose-300"
                        }
                      >
                        {b.score}/100
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card-surface rounded-3xl border border-white/12 p-5 lg:col-span-8">
            {bossError && (
              <div className="mb-4 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                {bossError}
              </div>
            )}

            {bossChallenge ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-[#1c1033] to-[#0a1430] p-4">
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      {bossChallenge.bossTitle}
                    </span>
                    <h3 className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                      {bossChallenge.bossName}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">
                      {bossChallenge.selectionRationale}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-xs text-cyan-200">
                    <Clock className="h-4 w-4 text-cyan-300" />
                    <span>{bossElapsedSec}s</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {bossChallenge.conceptsCombined.map((c) => (
                      <span
                        key={c}
                        className="rounded-lg border border-purple-400/35 bg-purple-500/15 px-2.5 py-1 font-mono text-[11px] text-purple-200"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  {bossHintsUsed < 3 && !bossReport?.passed && (
                    <button
                      type="button"
                      onClick={() => setBossHintsUsed((h) => Math.min(3, h + 1))}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1 font-mono text-xs text-amber-200"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      Unlock Boss Hint ({bossHintsUsed}/3)
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-200">
                  {bossChallenge.mission.prompt}
                </p>

                {bossHintsUsed > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3">
                    {bossChallenge.progressiveHints
                      .slice(0, bossHintsUsed)
                      .map((h, i) => (
                        <p key={i} className="text-xs text-amber-100">
                          {h}
                        </p>
                      ))}
                  </div>
                )}

                {bossChallenge.mission.type === "coding_challenge" && (
                  <CodeEditor
                    value={bossCode}
                    onChange={setBossCode}
                    starterCode={bossChallenge.mission.starterCode}
                    languageLabel={bossChallenge.mission.languageLabel}
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={bossLoading || Boolean(bossReport?.duplicateBlocked)}
                    onClick={() => void handleStrikeBoss()}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white hover:brightness-110 disabled:opacity-50"
                  >
                    {bossLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                    Strike Adaptive Boss
                  </button>
                </div>

                {bossReport && (
                  <div
                    className={`space-y-2 rounded-2xl border p-4 text-xs ${
                      bossReport.passed
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                        : "border-rose-400/40 bg-rose-500/10 text-rose-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-mono text-sm font-bold">
                        {bossReport.passed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-300" />
                        )}
                        Score: {bossReport.score}/100
                      </span>
                      <span className="font-mono text-[11px]">
                        {bossReport.hintsUsed} hint(s) • {bossReport.elapsedSeconds}s
                      </span>
                    </div>
                    <p>{bossReport.performanceSummary}</p>
                    <p className="text-slate-200">
                      <strong>Post-Challenge Explanation: </strong>
                      {bossReport.postChallengeExplanation}
                    </p>
                    <p className="text-cyan-200">
                      <strong>Next Step: </strong>
                      {bossReport.nextStepAdvice}
                    </p>
                    <p className="font-mono text-[10px] text-slate-400">
                      {bossReport.rewardsNote}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#060b1d]/80 p-8 text-center">
                <Swords className="mx-auto h-9 w-9 text-amber-300" />
                <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                  Personalized Adaptive Boss Arena
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                  Summon a verified challenge tailored to combine your weak topics or push your strongest world forward, complete with progressive hints and post-battle analysis.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
