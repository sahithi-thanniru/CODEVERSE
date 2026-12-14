export type LearningDifficultyPreference =
  | "Adaptive"
  | "Beginner"
  | "Intermediate"
  | "Advanced";

export type EditorTheme =
  | "cyber-navy"
  | "midnight-purple"
  | "matrix-cyan"
  | "high-contrast";

export type AppearanceMode = "dark" | "light" | "system";

export interface UserSettings {
  learning_difficulty: LearningDifficultyPreference;
  daily_goal_minutes: 10 | 20 | 30 | 45 | 60;
  editor_theme: EditorTheme;
  appearance_mode: AppearanceMode;
  animations_enabled: boolean;
  reduced_motion: boolean;
  master_sound: boolean;
  reward_sound: boolean;
  battle_sound: boolean;
  sound_volume: number;
  notify_achievements: boolean;
  notify_battle_invites: boolean;
  notify_learning_reminders: boolean;
  notify_level_completions: boolean;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  learning_difficulty: "Adaptive",
  daily_goal_minutes: 20,
  editor_theme: "cyber-navy",
  appearance_mode: "light",
  animations_enabled: true,
  reduced_motion: false,
  master_sound: true,
  reward_sound: true,
  battle_sound: true,
  sound_volume: 75,
  notify_achievements: true,
  notify_battle_invites: true,
  notify_learning_reminders: true,
  notify_level_completions: true,
};
