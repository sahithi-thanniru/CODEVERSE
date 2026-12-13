"use server";

import crypto from "node:crypto";
import { getWorldBySlug } from "@/data/worlds";
import {
  evaluateAdaptiveBossAttempt,
  generatePersonalizedBossChallengeWithAI,
  type AdaptiveBossAnalysisReport,
  type AdaptiveBossChallenge,
  type AdaptiveBossFocusMode,
} from "@/lib/ai/boss-challenge-engine";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";
import { classifyProfileError } from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import type { DifficultyStage, WorldSlug } from "@/types/worlds";

const VALID_MODES: Set<AdaptiveBossFocusMode> = new Set([
  "weak_topics",
  "language_mastery",
  "mixed_concepts",
]);

const VALID_DIFFICULTIES: Set<DifficultyStage> = new Set([
  "Beginner",
  "Intermediate",
  "Advanced",
]);

/**
 * Generates a verified personalized Adaptive Boss Challenge for the signed-in learner.
 */
export async function generateAdaptiveBossAction(input?: {
  worldSlug?: WorldSlug;
  focusMode?: AdaptiveBossFocusMode;
  difficulty?: DifficultyStage;
}): Promise<{ ok: boolean; challenge: AdaptiveBossChallenge | null; error?: string }> {
  const intel = await getAuthenticatedLearningIntelligence();
  if (!intel.isAuthenticated || !intel.userId) {
    return { ok: false, challenge: null, error: "Authentication required." };
  }

  if (input?.worldSlug && !getWorldBySlug(input.worldSlug)) {
    return { ok: false, challenge: null, error: "Invalid coding world." };
  }

  const runNonce = crypto.randomUUID().slice(0, 8);
  const challenge = await generatePersonalizedBossChallengeWithAI({
    userId: intel.userId,
    profile: intel.learningProfile,
    worldSlug: input?.worldSlug,
    focusMode:
      input?.focusMode && VALID_MODES.has(input.focusMode)
        ? input.focusMode
        : undefined,
    difficulty:
      input?.difficulty && VALID_DIFFICULTIES.has(input.difficulty)
        ? input.difficulty
        : undefined,
    runNonce,
  });

  return { ok: true, challenge };
}

/**
 * Evaluates and stores an Adaptive Boss attempt on the server without altering
 * normal XP/Coins/Stars or Competitive Battle ratings. Blocks duplicate submissions
 * of the same `challengeRunId`.
 */
export async function submitAdaptiveBossAttemptAction(input: {
  challenge: AdaptiveBossChallenge;
  submittedCode: string;
  hintsUsed: number;
  elapsedSeconds: number;
}): Promise<{
  ok: boolean;
  report: AdaptiveBossAnalysisReport | null;
  persisted: boolean;
  migrationPending?: boolean;
  error?: string;
}> {
  const intel = await getAuthenticatedLearningIntelligence();
  if (!intel.isAuthenticated || !intel.userId) {
    return {
      ok: false,
      report: null,
      persisted: false,
      error: "Authentication required.",
    };
  }

  const world = getWorldBySlug(input.challenge.worldSlug);
  if (!world) {
    return {
      ok: false,
      report: null,
      persisted: false,
      error: "Invalid challenge world.",
    };
  }

  const report = evaluateAdaptiveBossAttempt({
    challenge: input.challenge,
    submittedCode: input.submittedCode,
    hintsUsed: input.hintsUsed,
    elapsedSeconds: input.elapsedSeconds,
  });

  const supabase = await createClient();
  const { error: insertError } = await supabase
    .from("adaptive_boss_attempts")
    .insert({
      user_id: intel.userId,
      challenge_run_id: input.challenge.challengeRunId.slice(0, 120),
      world_slug: world.slug,
      focus_mode: input.challenge.focusMode,
      difficulty: input.challenge.difficulty,
      concepts_tested: input.challenge.conceptsCombined,
      passed: report.passed,
      score: report.score,
      hints_used: report.hintsUsed,
      elapsed_seconds: report.elapsedSeconds,
      performance_summary: report.performanceSummary,
    });

  if (insertError) {
    if (classifyProfileError(insertError) === "table_missing") {
      return {
        ok: true,
        report,
        persisted: false,
        migrationPending: true,
      };
    }
    if (insertError.code === "23505") {
      return {
        ok: true,
        report: { ...report, duplicateBlocked: true },
        persisted: false,
      };
    }
    return {
      ok: true,
      report,
      persisted: false,
      error: insertError.message,
    };
  }

  return { ok: true, report, persisted: true };
}
