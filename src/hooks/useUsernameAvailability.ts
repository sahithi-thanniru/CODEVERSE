"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { validateUsername } from "@/lib/validation/auth";

export type UsernameAvailabilityStatus =
  | "idle"
  | "checking"
  | "available"
  | "taken";

interface CheckedEntry {
  username: string;
  status: "available" | "taken" | "idle";
}

/**
 * Debounced username availability check backed by Supabase's
 * `check_username_available` RPC, without synchronous setState in effects.
 */
export function useUsernameAvailability(
  username: string,
  enabled = true
): UsernameAvailabilityStatus {
  const trimmed = username.trim();
  const isFormatValid = Boolean(trimmed) && validateUsername(trimmed) === null;
  const [checked, setChecked] = useState<CheckedEntry | null>(null);

  useEffect(() => {
    if (!enabled || !isFormatValid) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.rpc("check_username_available", {
          target_username: trimmed,
        });
        if (cancelled) return;
        if (error) {
          setChecked({ username: trimmed, status: "idle" });
          return;
        }
        setChecked({
          username: trimmed,
          status: data === true ? "available" : "taken",
        });
      } catch {
        if (!cancelled) {
          setChecked({ username: trimmed, status: "idle" });
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, isFormatValid, trimmed]);

  if (!enabled || !isFormatValid) return "idle";
  if (checked?.username === trimmed) return checked.status;
  return "checking";
}
