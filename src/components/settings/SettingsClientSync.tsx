"use client";

import { useEffect } from "react";
import {
  ANIMATIONS_PREF_STORAGE_KEY,
  APPEARANCE_STORAGE_KEY,
  EDITOR_THEME_STORAGE_KEY,
  MOTION_PREF_STORAGE_KEY,
  PREFERENCES_SYNC_EVENT,
  type ClientPreferencesDetail,
} from "@/components/ui/MotionProvider";
import { saveSoundConfig } from "@/lib/audio/reward-sound";
import { createClient } from "@/lib/supabase/client";
import type { AppearanceMode } from "@/types/settings";

export function SettingsClientSync({ isAuthenticated }: { isAuthenticated: boolean }) {
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    async function loadUserSettings() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || !active) return;

        const { data } = await supabase
          .from("user_settings")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!data || !active) return;

        window.localStorage.setItem(APPEARANCE_STORAGE_KEY, data.appearance_mode);
        window.localStorage.setItem(MOTION_PREF_STORAGE_KEY, String(data.reduced_motion));
        window.localStorage.setItem(
          ANIMATIONS_PREF_STORAGE_KEY,
          String(data.animations_enabled)
        );
        window.localStorage.setItem(EDITOR_THEME_STORAGE_KEY, data.editor_theme);

        saveSoundConfig({
          masterSound: Boolean(data.master_sound),
          rewardSound: Boolean(data.reward_sound),
          battleSound: Boolean(data.battle_sound),
          volume: typeof data.sound_volume === "number" ? data.sound_volume : 75,
        });

        const detail: ClientPreferencesDetail = {
          appearanceMode: data.appearance_mode as AppearanceMode,
          animationsEnabled: Boolean(data.animations_enabled),
          reducedMotion: Boolean(data.reduced_motion),
          editorTheme: data.editor_theme,
        };
        window.dispatchEvent(new CustomEvent(PREFERENCES_SYNC_EVENT, { detail }));
      } catch {
        // Ignore if table 005 hasn't been migrated yet
      }
    }

    void loadUserSettings();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  return null;
}
