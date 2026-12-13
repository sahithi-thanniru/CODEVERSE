"use server";

import { getWorldBySlug } from "@/data/worlds";
import {
  generateTutorResponse,
  type TutorConversationMessage,
  type TutorIntent,
  type TutorResponsePayload,
  type TutorTeachingMode,
} from "@/lib/ai/tutor";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";
import type { WorldSlug } from "@/types/worlds";

export interface AskTutorInput {
  worldSlug: WorldSlug;
  chapterNumber?: number;
  levelNumber?: number;
  intent: TutorIntent;
  teachingMode: TutorTeachingMode;
  prompt: string;
  submittedCode?: string;
  hintTier?: 1 | 2 | 3;
  history?: TutorConversationMessage[];
}

const VALID_INTENTS: Set<TutorIntent> = new Set([
  "explain_concept",
  "debug_code",
  "give_hint",
  "real_world_examples",
  "test_understanding",
]);

const VALID_MODES: Set<TutorTeachingMode> = new Set([
  "beginner",
  "interview",
  "practical",
  "exam",
]);

/**
 * Authenticated server action for CODEVERSE AI Personal Tutor.
 * Never trusts client-supplied mastery profiles; fetches authenticated student
 * intelligence strictly on the server.
 */
export async function askAITutorAction(
  input: AskTutorInput
): Promise<TutorResponsePayload & { error?: string }> {
  const intel = await getAuthenticatedLearningIntelligence();
  if (!intel.isAuthenticated || !intel.userId) {
    return {
      ok: false,
      source: "curriculum-tutor",
      providerStatus: {
        configured: false,
        providerName: null,
        modelName: null,
        mode: "deterministic-fallback",
        configurationHint: "Authentication required.",
      },
      worldSlug: "python",
      worldName: "Python Kingdom",
      matchedLevelNumber: null,
      matchedTopic: "Authentication",
      teachingMode: "beginner",
      intent: "explain_concept",
      headline: "Sign In Required",
      reply: "Please sign in to access your personalized CODEVERSE AI Tutor.",
      followUpSuggestions: [],
      personalizationNote: "Authenticated session required.",
      error: "Please sign in to use AI Tutor.",
    };
  }

  const world = getWorldBySlug(input.worldSlug);
  if (!world) {
    return {
      ok: false,
      source: "curriculum-tutor",
      providerStatus: {
        configured: false,
        providerName: null,
        modelName: null,
        mode: "deterministic-fallback",
        configurationHint: "Invalid coding world.",
      },
      worldSlug: "python",
      worldName: "Python Kingdom",
      matchedLevelNumber: null,
      matchedTopic: "Unknown",
      teachingMode: "beginner",
      intent: "explain_concept",
      headline: "Invalid Coding World",
      reply: "Select one of the supported CODEVERSE coding worlds.",
      followUpSuggestions: [],
      personalizationNote: "",
      error: "Invalid coding world.",
    };
  }

  const intent: TutorIntent = VALID_INTENTS.has(input.intent)
    ? input.intent
    : "explain_concept";
  const teachingMode: TutorTeachingMode = VALID_MODES.has(input.teachingMode)
    ? input.teachingMode
    : "beginner";

  const trimmedPrompt = (input.prompt ?? "").trim();
  const trimmedCode = (input.submittedCode ?? "").trim();
  if (!trimmedPrompt && !trimmedCode) {
    return {
      ok: false,
      source: "curriculum-tutor",
      providerStatus: {
        configured: false,
        providerName: null,
        modelName: null,
        mode: "deterministic-fallback",
        configurationHint: "Prompt or code is required.",
      },
      worldSlug: world.slug,
      worldName: world.name,
      matchedLevelNumber: null,
      matchedTopic: world.name,
      teachingMode,
      intent,
      headline: "Enter a Question or Code Snippet",
      reply: "Type a programming question or paste code for the tutor to analyze.",
      followUpSuggestions: [],
      personalizationNote: "",
      error: "Please provide a question or code snippet.",
    };
  }

  return generateTutorResponse({
    userId: intel.userId,
    worldSlug: world.slug,
    chapterNumber: input.chapterNumber,
    levelNumber: input.levelNumber,
    intent,
    teachingMode,
    prompt: trimmedPrompt || "Please inspect my submitted code.",
    submittedCode: trimmedCode,
    hintTier: input.hintTier,
    history: input.history,
    learningProfile: intel.learningProfile,
  });
}
