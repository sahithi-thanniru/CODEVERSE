"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { resolveGaMeasurementId } from "@/lib/ga-config";

export type GA4EventName =
  | "sign_up"
  | "login"
  | "onboarding_complete"
  | "level_started"
  | "level_completed"
  | "stage_completed"
  | "ai_tutor_used"
  | "ai_question_generated"
  | "ai_code_review_used"
  | "adaptive_boss_started"
  | "boss_challenge_completed"
  | "battle_started"
  | "battle_completed";

export interface AnalyticsEventParams {
  world_slug?: string;
  programming_language?: string;
  difficulty?: string;
  level_number?: number;
  feature_name?: string;
  success?: boolean;
}

const MAX_PARAM_TEXT_LENGTH = 120;

export { resolveGaMeasurementId };

function sanitizeText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, MAX_PARAM_TEXT_LENGTH);
}

/**
 * Runtime allowlist guaranteeing no PII, credentials, source code, or user profiles
 * can ever be forwarded to Google Analytics.
 */
function sanitizeEventParams(
  params?: AnalyticsEventParams
): Record<string, string | number | boolean> {
  if (!params) return {};

  const sanitized: Record<string, string | number | boolean> = {};

  const worldSlug = sanitizeText(params.world_slug);
  if (worldSlug) sanitized.world_slug = worldSlug;

  const programmingLanguage = sanitizeText(params.programming_language);
  if (programmingLanguage) {
    sanitized.programming_language = programmingLanguage;
  }

  const difficulty = sanitizeText(params.difficulty);
  if (difficulty) sanitized.difficulty = difficulty;

  if (
    typeof params.level_number === "number" &&
    Number.isFinite(params.level_number)
  ) {
    sanitized.level_number = Math.trunc(params.level_number);
  }

  const featureName = sanitizeText(params.feature_name);
  if (featureName) sanitized.feature_name = featureName;

  if (typeof params.success === "boolean") {
    sanitized.success = params.success;
  }

  return sanitized;
}

function dispatchToGA(
  eventName: string,
  payload: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;
  if (!resolveGaMeasurementId(process.env.NEXT_PUBLIC_GA_ID)) return;

  try {
    // Ensure dataLayer exists if an event fires immediately during hydration
    // before the afterInteractive gtag bootstrap finishes executing.
    window.dataLayer = window.dataLayer || [];
    sendGAEvent("event", eventName, payload);
  } catch {
    // Analytics must never interrupt application behavior.
  }
}

/**
 * Safely dispatches a GA4 custom event with sanitized non-personal parameters.
 */
export function trackEvent(
  eventName: GA4EventName,
  params?: AnalyticsEventParams
): void {
  dispatchToGA(eventName, sanitizeEventParams(params));
}

/**
 * Safely dispatches a GA4 page_view event for client-side App Router navigation.
 * Strips query strings so tokens, codes, or email parameters are never sent.
 */
export function trackPageView(pathname: string, pageTitle?: string): void {
  const safePath = sanitizeText(pathname.split("?")[0]);
  if (!safePath) return;

  const payload: Record<string, string> = {
    page_path: safePath,
  };

  const safeTitle = sanitizeText(pageTitle);
  if (safeTitle) {
    payload.page_title = safeTitle;
  }

  dispatchToGA("page_view", payload);
}
