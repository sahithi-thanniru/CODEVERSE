export interface NavLinkItem {
  label: string;
  href: string;
}

export interface QuestStep {
  stepNumber: string;
  title: string;
  description: string;
  tag: string;
  iconName: "user" | "globe" | "terminal" | "trophy";
}

export interface CodingWorld {
  slug: string;
  name: string;
  realmName: string;
  tagline: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "All Tiers";
  levels: string;
  bosses: string;
  skills: string[];
  accent: "cyan" | "purple" | "indigo" | "teal";
  codeSnippet: string;
}

export interface GamificationFeature {
  id: string;
  title: string;
  metric: string;
  description: string;
  highlight: string;
  iconName: "swords" | "flag" | "coins" | "sparkles" | "flame" | "award";
  accent: "purple" | "cyan";
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Worlds", href: "/#worlds" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Leaderboard", href: "/leaderboard" },
];

export const HERO_TELEMETRY = [
  { label: "Coding Worlds", value: "6 Realms" },
  { label: "Progression", value: "50 Levels" },
  { label: "Raid Encounters", value: "10 Bosses" },
  { label: "Reward Loop", value: "XP & Streaks" },
];

export const HOW_IT_WORKS_STEPS: QuestStep[] = [
  {
    stepNumber: "01",
    title: "Choose Your Character",
    description:
      "Pick your cyber-coder archetype, equip a starter frame, and calibrate your mission loadout before entering the grid.",
    tag: "Avatar Setup",
    iconName: "user",
  },
  {
    stepNumber: "02",
    title: "Select Your Coding World",
    description:
      "Drop into themed programming realms from Python Foundations to Artificial Intelligence, tailored to your current rank.",
    tag: "World Map",
    iconName: "globe",
  },
  {
    stepNumber: "03",
    title: "Complete Coding Missions",
    description:
      "Write real code to solve tactical puzzles, fix broken systems, and defeat milestone Boss Challenges every 10 levels.",
    tag: "Live Quests",
    iconName: "terminal",
  },
  {
    stepNumber: "04",
    title: "Earn Rewards and Level Up",
    description:
      "Bank XP and Coins, protect your daily streak, unlock exclusive avatars, and climb toward Level 50 champion status.",
    tag: "Progression",
    iconName: "trophy",
  },
];

export const CODING_WORLDS: CodingWorld[] = [
  {
    slug: "python",
    name: "Python",
    realmName: "Serpent Spire",
    tagline: "Clean syntax, automation & algorithmic power",
    description:
      "Master variables, loops, data structures, and scripting quests inside a neon cyber-observatory built for rapid mastery.",
    difficulty: "Beginner",
    levels: "Levels 1–50",
    bosses: "10 Bosses",
    skills: ["Control Flow", "Data Structures", "Automation"],
    accent: "cyan",
    codeSnippet: "def summon_quest(xp: int) -> int:\n  return xp * 2",
  },
  {
    slug: "java",
    name: "Java",
    realmName: "Iron Citadel",
    tagline: "Object-oriented mastery & fortress architecture",
    description:
      "Forge classes, interfaces, and scalable backend patterns while defending modular strongholds against runtime anomalies.",
    difficulty: "Intermediate",
    levels: "Levels 1–50",
    bosses: "10 Bosses",
    skills: ["OOP Design", "Collections", "JVM Patterns"],
    accent: "purple",
    codeSnippet: "class Guardian implements QuestUnit {\n  int power = 900;\n}",
  },
  {
    slug: "c-cpp",
    name: "C / C++",
    realmName: "Kernel Forge",
    tagline: "Low-level speed, pointers & memory control",
    description:
      "Venture deep into the engine core to conquer pointers, memory management, and high-throughput algorithmic combat.",
    difficulty: "Advanced",
    levels: "Levels 1–50",
    bosses: "10 Bosses",
    skills: ["Pointers", "Memory Safety", "STL Algorithms"],
    accent: "indigo",
    codeSnippet: "int* core = &energy;\n*core += 250;",
  },
  {
    slug: "javascript",
    name: "JavaScript",
    realmName: "Neon Nexus",
    tagline: "Async events, closures & dynamic engines",
    description:
      "Harness promises, event loops, and modern ES syntax across fast-paced missions that power the interactive web.",
    difficulty: "Beginner",
    levels: "Levels 1–50",
    bosses: "10 Bosses",
    skills: ["Async / Await", "DOM Logic", "Closures"],
    accent: "teal",
    codeSnippet: "const boost = await guild.claimReward(500);",
  },
  {
    slug: "web-development",
    name: "Web Development",
    realmName: "Pixel Bastion",
    tagline: "Responsive UI, components & full-stack APIs",
    description:
      "Construct resilient layouts, accessible interfaces, and reactive web applications from first markup to production routes.",
    difficulty: "All Tiers",
    levels: "Levels 1–50",
    bosses: "10 Bosses",
    skills: ["HTML & CSS", "React / Next", "REST APIs"],
    accent: "cyan",
    codeSnippet: "<MissionCard rank=\"S\" reward={1200} />",
  },
  {
    slug: "artificial-intelligence",
    name: "Artificial Intelligence",
    realmName: "Neural Horizon",
    tagline: "Tensors, neural nets & intelligent agents",
    description:
      "Train predictive models, tune vector pipelines, and command autonomous workflows inside the frontier research dome.",
    difficulty: "Advanced",
    levels: "Levels 1–50",
    bosses: "10 Bosses",
    skills: ["ML Foundations", "Neural Nets", "LLM Agents"],
    accent: "purple",
    codeSnippet: "model.train(dataset, { epochs: 50 });",
  },
];

export const GAMIFICATION_FEATURES: GamificationFeature[] = [
  {
    id: "boss-challenges",
    title: "10-Level Boss Challenges",
    metric: "Every 10th Level",
    description:
      "Prove your mastery in timed multi-stage boss encounters that combine debugging, optimization, and architecture under pressure.",
    highlight: "10 Boss Tiers per World",
    iconName: "swords",
    accent: "purple",
  },
  {
    id: "level-milestones",
    title: "50-Level Milestones",
    metric: "LVL 01 → LVL 50",
    description:
      "Progress through structured rank tiers—from Initiate and Code Scout to Architect and Grand Champion—with clear mastery gates.",
    highlight: "5 Major Rank Divisions",
    iconName: "flag",
    accent: "cyan",
  },
  {
    id: "xp-coins",
    title: "XP and Coins",
    metric: "+XP & Gold",
    description:
      "Every completed mission, clean refactor, and bonus objective awards Experience Points to level up and Coins for gear upgrades.",
    highlight: "Zero-Bug Bonus Multipliers",
    iconName: "coins",
    accent: "purple",
  },
  {
    id: "exclusive-avatars",
    title: "Exclusive Avatars",
    metric: "24+ Unlockables",
    description:
      "Customize your identity with cyber-knights, holographic visors, animated aura frames, and rare boss-drop cosmetics.",
    highlight: "Season & Boss Exclusives",
    iconName: "sparkles",
    accent: "cyan",
  },
  {
    id: "daily-streaks",
    title: "Daily Streaks",
    metric: "2x Multiplier",
    description:
      "Build an unstoppable coding habit. Keep your flame alive daily to stack XP multipliers and earn streak-saver shields.",
    highlight: "7 / 30 / 100 Day Chests",
    iconName: "flame",
    accent: "purple",
  },
  {
    id: "achievement-badges",
    title: "Achievement Badges",
    metric: "Showcase Vault",
    description:
      "Collect rare badges for first-try clears, speedrun missions, polyglot world completions, and seasonal arena rankings.",
    highlight: "Verifiable Profile Trophy Case",
    iconName: "award",
    accent: "cyan",
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: "Platform",
    links: [
      { label: "Home", href: "/" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Explore Worlds", href: "/#worlds" },
      { label: "Worlds Catalog", href: "/worlds" },
    ],
  },
  {
    heading: "Arena & Progress",
    links: [
      { label: "Rewards & XP", href: "/#gamification" },
      { label: "Leaderboard", href: "/leaderboard" },
      { label: "Get Started", href: "/get-started" },
      { label: "Login", href: "/login" },
    ],
  },
];
