import {
  CHARACTER_AVATARS,
  type GamingAvatarOption,
} from "@/data/avatars";
import type { CodingLanguageOption, ExperienceLevel } from "@/types/profile";

export { type GamingAvatarOption };
export const GAMING_AVATARS: GamingAvatarOption[] = CHARACTER_AVATARS;

export const ONBOARDING_LANGUAGES: {
  id: CodingLanguageOption;
  realm: string;
  summary: string;
}[] = [
  { id: "Python", realm: "Serpent Spire", summary: "Automation, data & AI" },
  { id: "Java", realm: "Iron Citadel", summary: "OOP & enterprise systems" },
  { id: "C", realm: "Kernel Forge", summary: "Memory & low-level core" },
  { id: "C++", realm: "Kernel Forge", summary: "Speed, STL & game engines" },
  { id: "JavaScript", realm: "Neon Nexus", summary: "Async logic & web apps" },
  { id: "HTML/CSS", realm: "Pixel Bastion", summary: "Layouts & responsive UI" },
];

export const EXPERIENCE_LEVELS: {
  id: ExperienceLevel;
  rankTitle: string;
  description: string;
}[] = [
  {
    id: "Beginner",
    rankTitle: "Rank I • Initiate",
    description: "Brand new to coding or writing your very first programs.",
  },
  {
    id: "Basic",
    rankTitle: "Rank II • Scout",
    description: "Familiar with variables, loops, and simple functions.",
  },
  {
    id: "Intermediate",
    rankTitle: "Rank III • Vanguard",
    description: "Comfortable building projects and debugging multi-file code.",
  },
  {
    id: "Advanced",
    rankTitle: "Rank IV • Architect",
    description: "Strong grasp of algorithms, architecture, and optimization.",
  },
  {
    id: "Expert",
    rankTitle: "Rank V • Grandmaster",
    description: "Seasoned engineer ready for high-tier boss challenges.",
  },
];
