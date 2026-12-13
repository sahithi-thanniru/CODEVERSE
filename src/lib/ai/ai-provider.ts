/**
 * Server-side AI Provider Abstraction (Phase 8 Architecture).
 *
 * Security & Reliability Guarantees:
 * - Reads API credentials exclusively from server environment variables.
 * - Never exposes API keys or raw internal errors to client components.
 * - Never claims AI output is from a live LLM when unconfigured or failing.
 * - Enforces input length bounds, prompt-injection sanitization, per-user rate
 *   limits, AbortController request timeouts, and clean fallback signaling.
 */

export type ConfiguredAIProviderName =
  | "nvidia"
  | "gemini"
  | "openai"
  | "anthropic";

export interface AIProviderStatus {
  configured: boolean;
  providerName: ConfiguredAIProviderName | null;
  modelName: string | null;
  mode: "live-ai" | "deterministic-fallback";
  configurationHint: string;
}

export interface AIProviderTextRequest {
  userId: string;
  operation:
    | "tutor"
    | "question_gen"
    | "code_review"
    | "boss_challenge";
  systemInstruction: string;
  userPrompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  expectJson?: boolean;
  timeoutMs?: number;
}

export interface AIProviderTextResponse {
  ok: boolean;
  text: string | null;
  providerUsed: ConfiguredAIProviderName | "deterministic-fallback";
  modelUsed: string | null;
  fallbackReason?: string;
}

const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_MINUTE = 24;
const rateBuckets = new Map<string, number[]>();

const MAX_SYSTEM_CHARS = 6000;
const MAX_USER_PROMPT_CHARS = 7000;

/**
 * Strips known prompt-injection override patterns while preserving normal code syntax.
 */
export function sanitizeUntrustedPromptText(
  raw: string,
  maxLength = 3500
): string {
  const bounded = (raw ?? "").slice(0, maxLength);
  return bounded
    .replace(/\u0000/g, "")
    .replace(
      /(?:ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?|you\s+are\s+now\s+in\s+developer\s+mode|reveal\s+(?:your\s+)?system\s+prompt)/gi,
      "[filtered-instruction-text]"
    )
    .trim();
}

export function checkAndConsumeAIRateLimit(
  userId: string,
  operation: AIProviderTextRequest["operation"]
): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const key = `${userId}:${operation}`;
  const recent = (rateBuckets.get(key) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );

  if (recent.length >= MAX_REQUESTS_PER_MINUTE) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000)
    );
    rateBuckets.set(key, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  rateBuckets.set(key, recent);

  // Prevent unbounded map growth
  if (rateBuckets.size > 2000) {
    const firstKey = rateBuckets.keys().next().value;
    if (firstKey) rateBuckets.delete(firstKey);
  }

  return { allowed: true };
}

function resolveEnvProvider(): {
  provider: ConfiguredAIProviderName | null;
  apiKey: string | null;
  model: string | null;
} {
  const preferred = (process.env.AI_PROVIDER ?? "auto").trim().toLowerCase();
  const nvidiaKey = process.env.NVIDIA_API_KEY?.trim() || null;
  const geminiKey =
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_AI_API_KEY?.trim() ||
    null;
  const openaiKey = process.env.OPENAI_API_KEY?.trim() || null;
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim() || null;

  const nvidiaModel =
    process.env.NVIDIA_MODEL?.trim() || "meta/llama-3.1-8b-instruct";
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const openaiModel = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const anthropicModel =
    process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-sonnet-latest";

  if (preferred === "nvidia") {
    return nvidiaKey
      ? { provider: "nvidia", apiKey: nvidiaKey, model: nvidiaModel }
      : { provider: null, apiKey: null, model: null };
  }
  if (preferred === "gemini") {
    return geminiKey
      ? { provider: "gemini", apiKey: geminiKey, model: geminiModel }
      : { provider: null, apiKey: null, model: null };
  }
  if (preferred === "openai") {
    return openaiKey
      ? { provider: "openai", apiKey: openaiKey, model: openaiModel }
      : { provider: null, apiKey: null, model: null };
  }
  if (preferred === "anthropic") {
    return anthropicKey
      ? { provider: "anthropic", apiKey: anthropicKey, model: anthropicModel }
      : { provider: null, apiKey: null, model: null };
  }

  if (nvidiaKey) {
    return { provider: "nvidia", apiKey: nvidiaKey, model: nvidiaModel };
  }
  if (geminiKey) {
    return { provider: "gemini", apiKey: geminiKey, model: geminiModel };
  }
  if (openaiKey) {
    return { provider: "openai", apiKey: openaiKey, model: openaiModel };
  }
  if (anthropicKey) {
    return {
      provider: "anthropic",
      apiKey: anthropicKey,
      model: anthropicModel,
    };
  }

  return { provider: null, apiKey: null, model: null };
}

/**
 * Inspects whether a live server-side LLM provider is configured.
 * Safe to pass result to client components (contains zero credentials).
 */
export function getAIProviderStatus(): AIProviderStatus {
  const resolved = resolveEnvProvider();
  if (resolved.provider && resolved.apiKey) {
    return {
      configured: true,
      providerName: resolved.provider,
      modelName: resolved.model,
      mode: "live-ai",
      configurationHint: `Connected to server-side ${resolved.provider} (${resolved.model}) with deterministic curriculum fallbacks enabled.`,
    };
  }

  return {
    configured: false,
    providerName: null,
    modelName: null,
    mode: "deterministic-fallback",
    configurationHint:
      "Live generative LLM responses require setting NVIDIA_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY in .env.local (server-only). Curriculum-grounded deterministic mode is active.",
  };
}

/**
 * Invokes the configured server-side LLM with timeout, strict bounds, and graceful
 * fallback signaling when unconfigured, rate-limited, or returning malformed output.
 */
export async function requestServerAI(
  req: AIProviderTextRequest
): Promise<AIProviderTextResponse> {
  const resolved = resolveEnvProvider();
  if (!resolved.provider || !resolved.apiKey || !resolved.model) {
    return {
      ok: false,
      text: null,
      providerUsed: "deterministic-fallback",
      modelUsed: null,
      fallbackReason: "No server-side AI provider key configured.",
    };
  }

  const rate = checkAndConsumeAIRateLimit(req.userId, req.operation);
  if (!rate.allowed) {
    return {
      ok: false,
      text: null,
      providerUsed: "deterministic-fallback",
      modelUsed: null,
      fallbackReason: `Rate limit reached (${rate.retryAfterSeconds}s cooldown); served curriculum fallback.`,
    };
  }

  const systemText = req.systemInstruction.slice(0, MAX_SYSTEM_CHARS);
  const userText = req.userPrompt.slice(0, MAX_USER_PROMPT_CHARS);
  const defaultTimeout = resolved.provider === "nvidia" ? 22_000 : 12_000;
  const timeoutMs = Math.min(
    25_000,
    Math.max(3_000, req.timeoutMs ?? defaultTimeout)
  );

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let rawText: string | null = null;

    if (resolved.provider === "nvidia") {
      const baseUrl = (
        process.env.NVIDIA_BASE_URL?.trim() ||
        "https://integrate.api.nvidia.com/v1"
      ).replace(/\/+$/, "");
      const endpoint = `${baseUrl}/chat/completions`;
      const isReasoningModel = resolved.model.toLowerCase().includes("reasoning");
      const maxTokens = Math.max(
        req.maxOutputTokens ?? 900,
        isReasoningModel ? 1800 : 900
      );

      const resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resolved.apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: resolved.model,
          temperature: req.temperature ?? 0.35,
          max_tokens: maxTokens,
          stream: false,
          messages: [
            { role: "system", content: systemText },
            { role: "user", content: userText },
          ],
        }),
      });

      if (!resp.ok) {
        return {
          ok: false,
          text: null,
          providerUsed: "deterministic-fallback",
          modelUsed: null,
          fallbackReason: `NVIDIA provider returned HTTP ${resp.status}.`,
        };
      }

      const data = (await resp.json()) as {
        choices?: { message?: { content?: string | null } }[];
      };
      const content = data?.choices?.[0]?.message?.content ?? "";
      rawText = content
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .trim() || null;
    } else if (resolved.provider === "gemini") {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        resolved.model
      )}:generateContent`;
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": resolved.apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemText }] },
          contents: [{ role: "user", parts: [{ text: userText }] }],
          generationConfig: {
            temperature: req.temperature ?? 0.35,
            maxOutputTokens: req.maxOutputTokens ?? 900,
            ...(req.expectJson ? { responseMimeType: "application/json" } : {}),
          },
        }),
      });

      if (!resp.ok) {
        return {
          ok: false,
          text: null,
          providerUsed: "deterministic-fallback",
          modelUsed: null,
          fallbackReason: `Provider returned HTTP ${resp.status}.`,
        };
      }

      const data = (await resp.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      rawText =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .trim() || null;
    } else if (resolved.provider === "openai") {
      const resp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resolved.apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: resolved.model,
          temperature: req.temperature ?? 0.35,
          max_tokens: req.maxOutputTokens ?? 900,
          ...(req.expectJson ? { response_format: { type: "json_object" } } : {}),
          messages: [
            { role: "system", content: systemText },
            { role: "user", content: userText },
          ],
        }),
      });

      if (!resp.ok) {
        return {
          ok: false,
          text: null,
          providerUsed: "deterministic-fallback",
          modelUsed: null,
          fallbackReason: `Provider returned HTTP ${resp.status}.`,
        };
      }

      const data = (await resp.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      rawText = data?.choices?.[0]?.message?.content?.trim() || null;
    } else if (resolved.provider === "anthropic") {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": resolved.apiKey,
          "anthropic-version": "2023-06-01",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: resolved.model,
          max_tokens: req.maxOutputTokens ?? 900,
          temperature: req.temperature ?? 0.35,
          system: systemText,
          messages: [{ role: "user", content: userText }],
        }),
      });

      if (!resp.ok) {
        return {
          ok: false,
          text: null,
          providerUsed: "deterministic-fallback",
          modelUsed: null,
          fallbackReason: `Provider returned HTTP ${resp.status}.`,
        };
      }

      const data = (await resp.json()) as {
        content?: { type?: string; text?: string }[];
      };
      rawText =
        data?.content
          ?.filter((b) => b.type === "text")
          .map((b) => b.text ?? "")
          .join("")
          .trim() || null;
    }

    if (!rawText) {
      return {
        ok: false,
        text: null,
        providerUsed: "deterministic-fallback",
        modelUsed: null,
        fallbackReason: "Provider returned an empty response.",
      };
    }

    if (req.expectJson) {
      try {
        JSON.parse(extractJsonPayload(rawText));
      } catch {
        return {
          ok: false,
          text: null,
          providerUsed: "deterministic-fallback",
          modelUsed: null,
          fallbackReason: "Provider returned malformed JSON.",
        };
      }
    }

    return {
      ok: true,
      text: rawText,
      providerUsed: resolved.provider,
      modelUsed: resolved.model,
    };
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === "AbortError" || err.message.toLowerCase().includes("abort"));
    return {
      ok: false,
      text: null,
      providerUsed: "deterministic-fallback",
      modelUsed: null,
      fallbackReason: isAbort
        ? "AI provider request timed out; served curriculum fallback."
        : "AI provider unavailable; served curriculum fallback.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export function extractJsonPayload(raw: string): string {
  const trimmed = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}
