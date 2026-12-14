"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import type { AppearanceMode } from "@/types/settings";

export const PREFERENCES_SYNC_EVENT = "codeverse:preferences-sync";
export const EDITOR_THEME_STORAGE_KEY = "codeverse_editor_theme";
export const APPEARANCE_STORAGE_KEY = "codeverse_appearance_mode";
export const MOTION_PREF_STORAGE_KEY = "codeverse_reduced_motion";
export const ANIMATIONS_PREF_STORAGE_KEY = "codeverse_animations_enabled";

export interface ClientPreferencesDetail {
  appearanceMode?: AppearanceMode;
  animationsEnabled?: boolean;
  reducedMotion?: boolean;
  editorTheme?: string;
}

function applyAppearanceToDom(mode: AppearanceMode) {
  if (typeof document === "undefined") return;
  const prefersLight =
    mode === "light" ||
    (mode === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: light)").matches);

  document.documentElement.dataset.theme = prefersLight ? "light" : "dark";
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [motionMode, setMotionMode] = useState<"user" | "always">("user");

  useEffect(() => {
    const applyFromStorage = () => {
      try {
        const mode = (window.localStorage.getItem(APPEARANCE_STORAGE_KEY) ||
          "light") as AppearanceMode;
        const reduced =
          window.localStorage.getItem(MOTION_PREF_STORAGE_KEY) === "true";
        const animEnabled =
          window.localStorage.getItem(ANIMATIONS_PREF_STORAGE_KEY) !== "false";

        applyAppearanceToDom(mode);
        const nextMode = reduced || !animEnabled ? "always" : "user";
        setMotionMode((prev) => (prev === nextMode ? prev : nextMode));
      } catch {
        // Ignore storage errors
      }
    };

    const timer = window.setTimeout(applyFromStorage, 0);

    const onSync = (evt: Event) => {
      const detail = (evt as CustomEvent<ClientPreferencesDetail>).detail;
      if (!detail) return;
      if (detail.appearanceMode) {
        applyAppearanceToDom(detail.appearanceMode);
      }
      if (
        typeof detail.reducedMotion === "boolean" ||
        typeof detail.animationsEnabled === "boolean"
      ) {
        const reduced =
          detail.reducedMotion ??
          window.localStorage.getItem(MOTION_PREF_STORAGE_KEY) === "true";
        const animEnabled =
          detail.animationsEnabled ??
          window.localStorage.getItem(ANIMATIONS_PREF_STORAGE_KEY) !== "false";
        const nextMode = reduced || !animEnabled ? "always" : "user";
        setMotionMode((prev) => (prev === nextMode ? prev : nextMode));
      }
    };

    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
    const onSystemThemeChange = () => {
      try {
        const mode = (window.localStorage.getItem(APPEARANCE_STORAGE_KEY) ||
          "light") as AppearanceMode;
        if (mode === "system") {
          applyAppearanceToDom("system");
        }
      } catch {
        // Ignore storage errors
      }
    };

    window.addEventListener(PREFERENCES_SYNC_EVENT, onSync);
    mediaQuery.addEventListener("change", onSystemThemeChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(PREFERENCES_SYNC_EVENT, onSync);
      mediaQuery.removeEventListener("change", onSystemThemeChange);
    };
  }, []);

  return <MotionConfig reducedMotion={motionMode}>{children}</MotionConfig>;
}
