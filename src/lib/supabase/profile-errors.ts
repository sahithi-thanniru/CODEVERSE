import type { PostgrestError } from "@supabase/supabase-js";

export type ProfileLookupStatus =
  | "found"
  | "missing"
  | "permission_denied"
  | "table_missing"
  | "error";

export function classifyProfileError(
  error: PostgrestError | null
): Exclude<ProfileLookupStatus, "found" | "missing"> | null {
  if (!error) return null;

  const message = error.message.toLowerCase();
  if (
    error.code === "42501" ||
    message.includes("permission denied") ||
    message.includes("row-level security")
  ) {
    return "permission_denied";
  }

  if (error.code === "42P01" || message.includes("does not exist")) {
    return "table_missing";
  }

  return "error";
}

export function formatProfileErrorMessage(
  status: Exclude<ProfileLookupStatus, "found" | "missing">,
  rawMessage?: string | null
): string {
  switch (status) {
    case "permission_denied":
      return "Permission denied for table profiles. Verify SELECT, INSERT, and UPDATE privileges are granted to the authenticated role and RLS policies match auth.uid() = id.";
    case "table_missing":
      return "Supabase public.profiles table was not found. Run supabase/migrations/001_create_profiles.sql in your Supabase SQL Editor.";
    case "error":
      return rawMessage
        ? `Unable to verify your profile: ${rawMessage}`
        : "Unable to verify your profile due to a database error.";
  }
}
