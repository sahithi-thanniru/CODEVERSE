export type ExperienceLevel =
  | "Beginner"
  | "Basic"
  | "Intermediate"
  | "Advanced"
  | "Expert";

export type CodingLanguageOption =
  | "Python"
  | "Java"
  | "C"
  | "C++"
  | "JavaScript"
  | "HTML/CSS";

export interface UserProfile {
  id: string;
  full_name: string;
  username: string | null;
  avatar: string;
  unlocked_avatars?: string[];
  preferred_languages: string[];
  experience_level: ExperienceLevel;
  xp: number;
  coins: number;
  stars: number;
  current_level: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}
