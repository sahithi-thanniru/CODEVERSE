export type AvatarRarity = "Common" | "Rare" | "Epic" | "Legendary";

export interface GamingAvatarOption {
  id: string;
  name: string;
  role: string;
  tagline: string;
  rarity: AvatarRarity;
  costCoins: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export const RARITY_CONFIG: Record<
  AvatarRarity,
  {
    badgeCls: string;
    ringCls: string;
    glowCss: string;
    label: string;
  }
> = {
  Common: {
    badgeCls: "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)]",
    ringCls: "border-[var(--cv-border-strong)]",
    glowCss: "0 2px 10px -6px rgba(41, 41, 41, 0.12)",
    label: "Common",
  },
  Rare: {
    badgeCls: "border-[var(--cv-sage-border)] bg-[var(--cv-sage-soft)] text-[var(--cv-sage)]",
    ringCls: "border-[var(--cv-sage)]/55",
    glowCss: "0 4px 14px -6px rgba(120, 150, 141, 0.22)",
    label: "Rare",
  },
  Epic: {
    badgeCls: "border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]",
    ringCls: "border-[var(--cv-rose)]/60",
    glowCss: "0 4px 16px -6px rgba(167, 123, 131, 0.25)",
    label: "Epic",
  },
  Legendary: {
    badgeCls: "border-amber-300 bg-amber-50 text-amber-800",
    ringCls: "border-amber-400/75",
    glowCss: "0 6px 18px -6px rgba(180, 83, 9, 0.22)",
    label: "Legendary",
  },
};

export const CHARACTER_AVATARS: GamingAvatarOption[] = [
  // === COMMON (6 Free Starters) ===
  {
    id: "neon-knight",
    name: "Neon Knight",
    role: "Circuit Vanguard",
    tagline: "Frontline defender armed with radiant pulse armor.",
    rarity: "Common",
    costCoins: 0,
    primaryColor: "#22D3EE",
    secondaryColor: "#3B82F6",
    accentColor: "#67E8F9",
  },
  {
    id: "cyber-ninja",
    name: "Cyber Ninja",
    role: "Stealth Debugger",
    tagline: "Slices through silent bugs before a single crash triggers.",
    rarity: "Common",
    costCoins: 0,
    primaryColor: "#14B8A6",
    secondaryColor: "#A855F7",
    accentColor: "#5EEAD4",
  },
  {
    id: "hacker-pro",
    name: "Hacker Pro",
    role: "Terminal Ghost",
    tagline: "Commands dark-mode shells at lightning speed.",
    rarity: "Common",
    costCoins: 0,
    primaryColor: "#10B981",
    secondaryColor: "#22D3EE",
    accentColor: "#6EE7B7",
  },
  {
    id: "robot-boy",
    name: "Robot Boy",
    role: "Mecha Scout",
    tagline: "Precision-built droid tuned for clean loops and logic.",
    rarity: "Common",
    costCoins: 0,
    primaryColor: "#38BDF8",
    secondaryColor: "#6366F1",
    accentColor: "#BAE6FD",
  },
  {
    id: "robot-girl",
    name: "Robot Girl",
    role: "Nano Engineer",
    tagline: "High-speed synth unit calibrating reactive interfaces.",
    rarity: "Common",
    costCoins: 0,
    primaryColor: "#EC4899",
    secondaryColor: "#22D3EE",
    accentColor: "#F9A8D4",
  },
  {
    id: "fox-companion",
    name: "Fox Companion",
    role: "Binary Familiar",
    tagline: "Clever cyber-fox spotting edge cases first.",
    rarity: "Common",
    costCoins: 0,
    primaryColor: "#FB923C",
    secondaryColor: "#22D3EE",
    accentColor: "#FDBA74",
  },

  // === RARE (5 Avatars: 150-300 Coins) ===
  {
    id: "robo-hacker",
    name: "Robo Hacker",
    role: "Packet Automaton",
    tagline: "Autonomous bot executing encrypted terminal scripts.",
    rarity: "Rare",
    costCoins: 150,
    primaryColor: "#22D3EE",
    secondaryColor: "#10B981",
    accentColor: "#A7F3D0",
  },
  {
    id: "cyberpunk-boy",
    name: "Cyberpunk Boy",
    role: "Grid Runner",
    tagline: "Streetwise neon coder racing data highways.",
    rarity: "Rare",
    costCoins: 200,
    primaryColor: "#8B5CF6",
    secondaryColor: "#22D3EE",
    accentColor: "#DDD6FE",
  },
  {
    id: "cyberpunk-girl",
    name: "Cyberpunk Girl",
    role: "Holo Weaver",
    tagline: "Vibrant rebel styling responsive holographic HUDs.",
    rarity: "Rare",
    costCoins: 200,
    primaryColor: "#F472B6",
    secondaryColor: "#22D3EE",
    accentColor: "#FBCFE8",
  },
  {
    id: "space-explorer",
    name: "Space Explorer",
    role: "Orbit Navigator",
    tagline: "Charting deep-space telemetry beyond the atmosphere.",
    rarity: "Rare",
    costCoins: 250,
    primaryColor: "#60A5FA",
    secondaryColor: "#22D3EE",
    accentColor: "#E0F2FE",
  },
  {
    id: "fantasy-elf",
    name: "Fantasy Elf",
    role: "Arcane Compiler",
    tagline: "Ancient scholar weaving graceful recursive spells.",
    rarity: "Rare",
    costCoins: 300,
    primaryColor: "#34D399",
    secondaryColor: "#FBBF24",
    accentColor: "#A7F3D0",
  },

  // === EPIC (5 Avatars: 450-700 Coins) ===
  {
    id: "samurai-coder",
    name: "Samurai Coder",
    role: "Katana Refactorer",
    tagline: "Honors clean architecture with zero wasted lines.",
    rarity: "Epic",
    costCoins: 450,
    primaryColor: "#F43F5E",
    secondaryColor: "#8B5CF6",
    accentColor: "#FDA4AF",
  },
  {
    id: "tech-wizard",
    name: "Tech Wizard",
    role: "Algorithm Sage",
    tagline: "Masters dynamic programming inside starlit code tomes.",
    rarity: "Epic",
    costCoins: 500,
    primaryColor: "#A855F7",
    secondaryColor: "#38BDF8",
    accentColor: "#E9D5FF",
  },
  {
    id: "ice-mage",
    name: "Ice Mage",
    role: "Cryo Architect",
    tagline: "Freezes race conditions with crystalline precision.",
    rarity: "Epic",
    costCoins: 600,
    primaryColor: "#67E8F9",
    secondaryColor: "#6366F1",
    accentColor: "#ECFEFF",
  },
  {
    id: "fire-mage",
    name: "Fire Mage",
    role: "Runtime Pyro",
    tagline: "Ignites blazing fast builds with molten execution power.",
    rarity: "Epic",
    costCoins: 600,
    primaryColor: "#F97316",
    secondaryColor: "#EF4444",
    accentColor: "#FDE047",
  },
  {
    id: "alien-explorer",
    name: "Alien Explorer",
    role: "Xeno Cryptographer",
    tagline: "Decodes interstellar signals and quantum ciphers.",
    rarity: "Epic",
    costCoins: 700,
    primaryColor: "#2DD4BF",
    secondaryColor: "#A855F7",
    accentColor: "#99F6E4",
  },

  // === LEGENDARY (4 Avatars: 1000-2500 Coins) ===
  {
    id: "superhero-coder",
    name: "Superhero Coder",
    role: "Apex Defender",
    tagline: "Soars over production outages to save the grid.",
    rarity: "Legendary",
    costCoins: 1000,
    primaryColor: "#38BDF8",
    secondaryColor: "#F59E0B",
    accentColor: "#FEF08A",
  },
  {
    id: "shadow-warrior",
    name: "Shadow Warrior",
    role: "Void Striker",
    tagline: "Commands dark matter blades in elite boss battles.",
    rarity: "Legendary",
    costCoins: 1250,
    primaryColor: "#C084FC",
    secondaryColor: "#4F46E5",
    accentColor: "#F5D0FE",
  },
  {
    id: "dragon-guardian",
    name: "Dragon Guardian",
    role: "Kernel Wyrm",
    tagline: "Ancient mythic guardian protecting core memory vaults.",
    rarity: "Legendary",
    costCoins: 1500,
    primaryColor: "#F59E0B",
    secondaryColor: "#EF4444",
    accentColor: "#FDE68A",
  },
  {
    id: "golden-champion",
    name: "Golden Champion",
    role: "Season Sovereign",
    tagline: "Crowned grandmaster of every realm in CODEVERSE.",
    rarity: "Legendary",
    costCoins: 2500,
    primaryColor: "#FBBF24",
    secondaryColor: "#22D3EE",
    accentColor: "#FEF9C3",
  },
];

export const FREE_STARTER_AVATAR_IDS = CHARACTER_AVATARS.filter(
  (a) => a.costCoins === 0
).map((a) => a.id);

export const LEGACY_AVATAR_ALIASES: Record<string, string> = {
  "cyber-knight": "neon-knight",
  "neon-mage": "tech-wizard",
  "syntax-rogue": "cyber-ninja",
  "pixel-ranger": "cyberpunk-girl",
  "byte-sentinel": "robo-hacker",
  "void-architect": "shadow-warrior",
  "quantum-valkyrie": "ice-mage",
  "apex-overlord": "golden-champion",
};

export function canonicalizeAvatarId(rawId?: string | null): string {
  const trimmed = (rawId ?? "").trim();
  if (!trimmed) return "neon-knight";
  return LEGACY_AVATAR_ALIASES[trimmed] ?? trimmed;
}

export function resolveCharacterAvatar(
  rawId?: string | null
): GamingAvatarOption {
  const canonical = canonicalizeAvatarId(rawId);
  return (
    CHARACTER_AVATARS.find((item) => item.id === canonical) ??
    CHARACTER_AVATARS[0]
  );
}

export function isAvatarUnlockedForUser(
  avatarId: string,
  unlockedList?: string[] | null,
  fallbackCoins = 0
): boolean {
  const avatar = resolveCharacterAvatar(avatarId);
  if (avatar.costCoins === 0) return true;
  if (Array.isArray(unlockedList) && unlockedList.length > 0) {
    return unlockedList.some((id) => canonicalizeAvatarId(id) === avatar.id);
  }
  // Safe backwards compatibility if migration 006 hasn't added unlocked_avatars yet
  return fallbackCoins >= avatar.costCoins;
}
