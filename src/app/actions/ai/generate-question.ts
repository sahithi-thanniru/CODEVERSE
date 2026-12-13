"use server";

import { getWorldBySlug } from "@/data/worlds";
import {
  generateValidatedQuestion,
  type GeneratedQuestionDraft,
  type GeneratorQuestionCategory,
} from "@/lib/ai/question-generator";
import {
  evaluateMissionSubmission,
  type EvaluationResult,
  type MissionSubmissionPayload,
} from "@/lib/missions/safe-evaluator";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";
import { classifyProfileError } from "@/lib/supabase/profile-errors";
import { createClient } from "@/lib/supabase/server";
import type {
  DifficultyStage,
  MissionQuestion,
  WorldSlug,
} from "@/types/worlds";

const VALID_DIFFICULTIES: Set<DifficultyStage> = new Set([
  "Beginner",
  "Intermediate",
  "Advanced",
]);

const VALID_CATEGORIES: Set<GeneratorQuestionCategory> = new Set([
  "multiple_choice",
  "predict_output",
  "find_error",
  "complete_code",
  "debugging_challenge",
  "coding_problem",
  "real_world_task",
  "conceptual_question",
]);

/**
 * Generates an authenticated AI draft question validated through safe checks.
 * Never alters permanent curriculum files without manual review.
 */
export async function generateQuestionDraftAction(input: {
  worldSlug: WorldSlug;
  difficulty: DifficultyStage;
  category: GeneratorQuestionCategory;
  topic?: string;
  seed?: number;
}): Promise<{ ok: boolean; draft: GeneratedQuestionDraft | null; error?: string }> {
  const intel = await getAuthenticatedLearningIntelligence();
  if (!intel.isAuthenticated || !intel.userId) {
    return { ok: false, draft: null, error: "Authentication required." };
  }

  const world = getWorldBySlug(input.worldSlug);
  if (!world) {
    return { ok: false, draft: null, error: "Invalid coding world." };
  }

  const difficulty: DifficultyStage = VALID_DIFFICULTIES.has(input.difficulty)
    ? input.difficulty
    : "Beginner";
  const category: GeneratorQuestionCategory = VALID_CATEGORIES.has(input.category)
    ? input.category
    : "multiple_choice";

  const draft = await generateValidatedQuestion({
    userId: intel.userId,
    worldSlug: world.slug,
    difficulty,
    category,
    topic: input.topic,
    seed: input.seed,
  });

  if (!draft.validation.valid) {
    return {
      ok: false,
      draft,
      error: draft.validation.rejectionReasons.join(" "),
    };
  }

  return { ok: true, draft };
}

/**
 * Safely evaluates a user's practice answer against a validated draft question
 * without modifying XP, coins, stars, or curriculum tables.
 */
export async function evaluateDraftAnswerAction(input: {
  mission: MissionQuestion;
  payload: MissionSubmissionPayload;
}): Promise<{ ok: boolean; result?: EvaluationResult; error?: string }> {
  const intel = await getAuthenticatedLearningIntelligence();
  if (!intel.isAuthenticated) {
    return { ok: false, error: "Authentication required." };
  }
  const result = evaluateMissionSubmission(input.mission, input.payload);
  return { ok: true, result };
}

/**
 * Submits a validated AI question draft into the admin/human review queue
 * (`public.ai_generated_questions`, status='pending_review') without auto-publishing.
 */
export async function submitQuestionDraftForReviewAction(
  draft: GeneratedQuestionDraft
): Promise<{
  ok: boolean;
  persisted: boolean;
  migrationPending?: boolean;
  error?: string;
}> {
  const intel = await getAuthenticatedLearningIntelligence();
  if (!intel.isAuthenticated || !intel.userId) {
    return { ok: false, persisted: false, error: "Authentication required." };
  }

  if (!draft.validation.valid || draft.reviewStatus === "rejected") {
    return {
      ok: false,
      persisted: false,
      error: "Rejected or invalid question drafts cannot enter the review queue.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("ai_generated_questions").insert({
    created_by: intel.userId,
    world_slug: draft.worldSlug,
    difficulty: draft.difficulty,
    question_type: draft.mission.type,
    category: draft.category,
    topic: draft.topic,
    source: draft.source,
    review_status: "pending_review",
    question_payload: draft.mission,
    validation_report: draft.validation,
  });

  if (error) {
    if (classifyProfileError(error) === "table_missing") {
      return {
        ok: true,
        persisted: false,
        migrationPending: true,
        error:
          "Run supabase/migrations/008_ai_platform_tables.sql in Supabase SQL Editor to store question review drafts.",
      };
    }
    return { ok: false, persisted: false, error: error.message };
  }

  return { ok: true, persisted: true };
}
