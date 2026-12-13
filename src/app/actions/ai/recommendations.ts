"use server";

import { getWorldBySlug } from "@/data/worlds";
import {
  buildAdaptiveGlobalPlan,
  buildAdaptiveWorldGuidance,
  type AdaptiveGlobalPlan,
  type AdaptiveWorldGuidance,
} from "@/lib/ai/recommendation-engine";
import { getAuthenticatedLearningIntelligence } from "@/lib/supabase/learning-intelligence";
import { createClient } from "@/lib/supabase/server";
import type { UserLevelProgress, UserWorldState, WorldSlug } from "@/types/worlds";

export interface AdaptiveRecommendationsResponse {
  ok: boolean;
  unauthenticated?: boolean;
  globalPlan: AdaptiveGlobalPlan | null;
  worldGuidance: AdaptiveWorldGuidance | null;
  error?: string;
}

/**
 * Computes authoritative Phase 2 Adaptive Learning Engine recommendations
 * strictly on the server for the currently authenticated user.
 * Never accepts client-submitted mastery or difficulty scores.
 */
export async function getAdaptiveRecommendationsAction(
  worldSlug?: WorldSlug
): Promise<AdaptiveRecommendationsResponse> {
  if (worldSlug && !getWorldBySlug(worldSlug)) {
    return {
      ok: false,
      globalPlan: null,
      worldGuidance: null,
      error: "Invalid coding world specified.",
    };
  }

  const intelligence = await getAuthenticatedLearningIntelligence();
  if (!intelligence.isAuthenticated || !intelligence.userId || !intelligence.learningProfile) {
    return {
      ok: false,
      unauthenticated: true,
      globalPlan: null,
      worldGuidance: null,
    };
  }

  const globalPlan = buildAdaptiveGlobalPlan(intelligence.learningProfile);

  if (!worldSlug) {
    return {
      ok: true,
      globalPlan,
      worldGuidance: null,
    };
  }

  const supabase = await createClient();
  const [{ data: progressData }, { data: worldStateData }] = await Promise.all([
    supabase
      .from("world_progress")
      .select(
        "world_slug, level_number, stars_earned, xp_earned, boss_defeated, assessment_type, bonus_coins, completed_at"
      )
      .eq("user_id", intelligence.userId)
      .eq("world_slug", worldSlug),
    supabase
      .from("user_world_states")
      .select(
        "world_slug, unlocked_up_to_level, placement_stage, unlocked_badges, weak_topics"
      )
      .eq("user_id", intelligence.userId)
      .eq("world_slug", worldSlug)
      .maybeSingle(),
  ]);

  const worldGuidance = buildAdaptiveWorldGuidance({
    profile: intelligence.learningProfile,
    worldSlug,
    progressRows: (progressData as UserLevelProgress[] | null) ?? [],
    worldState: (worldStateData as UserWorldState | null) ?? null,
  });

  return {
    ok: true,
    globalPlan,
    worldGuidance,
  };
}
