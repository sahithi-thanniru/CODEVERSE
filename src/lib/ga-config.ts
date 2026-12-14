const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,}$/i;
const PLACEHOLDER_GA_PATTERN = /^G-X+$/i;

/**
 * Validates a GA4 Measurement ID and rejects empty strings or template placeholders.
 * Safe for both Server Components and Client Components.
 */
export function resolveGaMeasurementId(
  rawId?: string | null
): string | null {
  const trimmed = rawId?.trim() ?? "";
  if (!trimmed) return null;
  if (PLACEHOLDER_GA_PATTERN.test(trimmed)) return null;
  if (!GA_MEASUREMENT_ID_PATTERN.test(trimmed)) return null;
  return trimmed;
}
