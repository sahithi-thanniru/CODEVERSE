"use client";

import { motion, useReducedMotion } from "framer-motion";
import { type ReactNode, useId } from "react";
import {
  RARITY_CONFIG,
  resolveCharacterAvatar,
  type GamingAvatarOption,
} from "@/data/avatars";
import {
  getEvolutionStageById,
  resolveEvolutionStage,
  type EvolutionStageId,
} from "@/data/evolution";

interface GamingAvatarProps {
  avatarId: string;
  evolutionStage?: EvolutionStageId;
  completedLevels?: number;
  size?: "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "rounded";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<GamingAvatarProps["size"]>, string> = {
  sm: "h-10 w-10",
  md: "h-16 w-16",
  lg: "h-24 w-24",
  xl: "h-32 w-32",
};

function CharacterArtwork({
  avatar,
  stageNumber,
  animateAura,
  uid,
}: {
  avatar: GamingAvatarOption;
  stageNumber: 1 | 2 | 3 | 4 | 5;
  animateAura: boolean;
  uid: string;
}) {
  const { primaryColor: p, secondaryColor: s, accentColor: a } = avatar;
  const gradBg = `av-bg-${uid}`;
  const gradOutfit = `av-out-${uid}`;
  const gradWing = `av-wing-${uid}`;

  const renderCharacterTraits = (): ReactNode => {
    switch (avatar.id) {
      case "cyber-ninja":
        return (
          <>
            {/* Stealth cowl shoulders */}
            <path d="M16 120C20 88 35 79 60 79C85 79 100 88 104 120Z" fill="#0B132B" stroke={p} strokeWidth="2.4" />
            <path d="M36 88L60 100L84 88" stroke={s} strokeWidth="3" strokeLinecap="round" />
            {/* Cowl & mask */}
            <circle cx="60" cy="52" r="24" fill="#0F172A" stroke={p} strokeWidth="2" />
            {/* Headband with fluttering tail */}
            <path d="M34 40H86V49H34Z" fill="#1E1B4B" stroke={s} strokeWidth="1.8" />
            <path d="M84 42L101 34L97 45L104 51L84 47Z" fill={s} opacity="0.9" />
            {/* Slit mask opening + fierce cyan eyes */}
            <rect x="41" y="47" width="38" height="12" rx="5" fill="#FDE6D8" opacity="0.18" />
            <path d="M44 52L54 54L46 57Z" fill={a} />
            <path d="M76 52L66 54L74 57Z" fill={a} />
            {/* Mask bridge */}
            <path d="M38 61Q60 69 82 61L77 75Q60 80 43 75Z" fill="#1E293B" stroke={p} strokeWidth="1.5" />
          </>
        );

      case "tech-wizard":
        return (
          <>
            {/* Arcane robe & glowing collar */}
            <path d="M16 120C20 88 38 80 60 80C82 80 100 88 104 120Z" fill="#1E1046" stroke={p} strokeWidth="2.4" />
            <path d="M44 82L60 104L76 82" stroke={s} strokeWidth="2.4" fill="none" />
            {/* Neck & face */}
            <rect x="53" y="70" width="14" height="13" rx="5" fill="#F2C8B4" />
            <circle cx="60" cy="55" r="20" fill="#F7D5C4" />
            {/* Beard & flowing silver hair */}
            <path d="M39 50Q38 72 48 80L60 87L72 80Q82 72 81 50Z" fill="#CBD5E1" opacity="0.9" />
            <circle cx="60" cy="54" r="16" fill="#F7D5C4" />
            {/* Arcane glasses */}
            <circle cx="52" cy="53" r="5.5" fill="#0B132B" stroke={s} strokeWidth="2" />
            <circle cx="68" cy="53" r="5.5" fill="#0B132B" stroke={s} strokeWidth="2" />
            <line x1="57.5" y1="53" x2="62.5" y2="53" stroke={s} strokeWidth="2" />
            <circle cx="52" cy="53" r="2" fill={s} />
            <circle cx="68" cy="53" r="2" fill={s} />
            {/* Pointed Cyber Wizard Hat */}
            <path d="M27 42Q60 36 93 42L62 12L42 29Z" fill="#2E1065" stroke={p} strokeWidth="2.2" />
            <ellipse cx="60" cy="42" rx="34" ry="5.5" fill="#3B0764" stroke={s} strokeWidth="2" />
            <path d="M56 27L60 22L64 27L60 32Z" fill={a} />
          </>
        );

      case "robo-hacker":
        return (
          <>
            {/* Metal torso */}
            <path d="M18 120C22 89 37 82 60 82C83 82 98 89 102 120Z" fill="#0F172A" stroke={p} strokeWidth="2.4" />
            <rect x="49" y="92" width="22" height="14" rx="4" fill="#020617" stroke={s} strokeWidth="1.8" />
            <circle cx="55" cy="99" r="2" fill={s} />
            <circle cx="65" cy="99" r="2" fill={p} />
            {/* Bot monitor head */}
            <rect x="33" y="29" width="54" height="46" rx="14" fill="#1E293B" stroke={p} strokeWidth="2.4" />
            <rect x="39" y="36" width="42" height="28" rx="9" fill="#020617" stroke={s} strokeWidth="1.6" />
            {/* Binary terminal visor eyes: > _ */}
            <path d="M46 46L52 50L46 54" stroke={s} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="59" y="52" width="12" height="3" rx="1.5" fill={a} />
            {/* Twin antennae */}
            <line x1="44" y1="29" x2="39" y2="17" stroke={p} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="39" cy="16" r="3" fill={s} />
            <line x1="76" y1="29" x2="81" y2="17" stroke={p} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="81" cy="16" r="3" fill={s} />
          </>
        );

      case "superhero-coder":
        return (
          <>
            {/* Hero cape & chest emblem */}
            <path d="M12 120C14 86 29 76 60 76C91 76 106 86 108 120Z" fill="#1D4ED8" stroke={s} strokeWidth="2.5" />
            <path d="M22 120C26 90 41 82 60 82C79 82 94 90 98 120Z" fill="#0F172A" stroke={p} strokeWidth="2" />
            <polygon points="60,88 68,97 60,108 52,97" fill={s} stroke={a} strokeWidth="1.5" />
            {/* Head */}
            <rect x="53" y="69" width="14" height="14" rx="5" fill="#F2C2A8" />
            <circle cx="60" cy="52" r="21" fill="#F7CEB8" />
            {/* Hero hair */}
            <path d="M38 48C37 31 50 23 64 25C77 27 83 36 81 48C74 36 53 33 38 48Z" fill="#78350F" />
            <path d="M55 28L66 19L64 31Z" fill="#92400E" />
            {/* Glowing hero mask & eyes */}
            <path d="M40 46H80L76 58H64L60 54L56 58H44Z" fill="#0284C7" stroke={p} strokeWidth="1.5" />
            <ellipse cx="51" cy="52" rx="4" ry="2.6" fill="#FFFFFF" />
            <ellipse cx="69" cy="52" rx="4" ry="2.6" fill="#FFFFFF" />
            {/* Smile */}
            <path d="M53 63Q60 67 67 63" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      case "space-explorer":
        return (
          <>
            {/* Spacesuit shoulders & chest badge */}
            <path d="M14 120C18 86 35 78 60 78C85 78 102 86 106 120Z" fill="#E2E8F0" stroke={p} strokeWidth="2.5" />
            <ellipse cx="60" cy="81" rx="22" ry="6" fill="#1E293B" stroke={s} strokeWidth="2" />
            <circle cx="60" cy="100" r="6" fill={p} />
            {/* Glass space helmet */}
            <circle cx="60" cy="50" r="28" fill="#0F172A" stroke="#CBD5E1" strokeWidth="3.2" />
            <circle cx="60" cy="50" r="23" fill="#1E293B" />
            {/* Face inside helmet */}
            <circle cx="60" cy="52" r="17" fill="#F4C7B0" />
            <path d="M43 46Q58 36 77 46C74 35 50 34 43 46Z" fill="#334155" />
            <circle cx="53" cy="52" r="2.6" fill="#0F172A" />
            <circle cx="67" cy="52" rx="2.6" ry="2.6" fill="#0F172A" />
            <path d="M54 60Q60 64 66 60" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
            {/* Visor glass reflection */}
            <path d="M39 40Q48 28 65 29" stroke={a} strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          </>
        );

      case "shadow-warrior":
        return (
          <>
            {/* Obsidian armored shoulders */}
            <path d="M14 120C18 85 33 77 60 77C87 77 102 85 106 120Z" fill="#09071A" stroke={p} strokeWidth="2.4" />
            <path d="M22 88L39 77L45 96Z" fill="#1E1B4B" stroke={p} strokeWidth="1.6" />
            <path d="M98 88L81 77L75 96Z" fill="#1E1B4B" stroke={p} strokeWidth="1.6" />
            {/* Horned void helm */}
            <path d="M34 38L23 19L44 29Z" fill={s} stroke={p} strokeWidth="1.6" />
            <path d="M86 38L97 19L76 29Z" fill={s} stroke={p} strokeWidth="1.6" />
            <path d="M36 48C36 31 46 24 60 24C74 24 84 31 84 48V62C84 71 73 77 60 77C47 77 36 71 36 62Z" fill="#0F0B26" stroke={p} strokeWidth="2.2" />
            {/* Piercing violet eyes */}
            <path d="M44 50L55 54L45 57Z" fill={a} />
            <path d="M76 50L65 54L75 57Z" fill={a} />
            <path d="M55 64L60 69L65 64" stroke={p} strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case "dragon-guardian":
        return (
          <>
            {/* Dragon scale armor */}
            <path d="M14 120C18 86 34 78 60 78C86 78 102 86 106 120Z" fill="#450A0A" stroke={p} strokeWidth="2.5" />
            <polygon points="60,84 69,96 60,110 51,96" fill={p} stroke={a} strokeWidth="1.5" />
            {/* Mythic curved horns */}
            <path d="M39 36C27 29 24 18 32 13C36 22 41 27 47 32Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.6" />
            <path d="M81 36C93 29 96 18 88 13C84 22 79 27 73 32Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.6" />
            {/* Dragon helm / crest */}
            <path d="M37 47C37 32 47 24 60 24C73 24 83 32 83 47V61C83 70 72 77 60 77C48 77 37 70 37 61Z" fill="#7F1D1D" stroke={p} strokeWidth="2.2" />
            <polygon points="60,22 65,35 60,41 55,35" fill={a} />
            {/* Golden dragon eyes */}
            <path d="M44 49L55 53L46 56Z" fill="#FDE047" />
            <path d="M76 49L65 53L74 56Z" fill="#FDE047" />
          </>
        );

      case "hacker-pro":
        return (
          <>
            {/* Dark neon hoodie */}
            <path d="M16 120C20 87 35 79 60 79C85 79 100 87 104 120Z" fill="#064E3B" stroke={p} strokeWidth="2.3" />
            <path d="M46 80V108M74 80V108" stroke={s} strokeWidth="2" strokeLinecap="round" />
            {/* Hoodie cowl */}
            <path d="M31 54C31 30 43 20 60 20C77 20 89 30 89 54V74C89 80 78 82 60 82C42 82 31 80 31 74Z" fill="#022C22" stroke={p} strokeWidth="2.2" />
            <circle cx="60" cy="54" r="17" fill="#0F172A" />
            {/* Hair bangs under hood */}
            <path d="M44 45Q60 36 76 45C73 36 47 36 44 45Z" fill="#1E293B" />
            {/* Matrix green/cyan AR glasses */}
            <rect x="42" y="48" width="16" height="9" rx="2.5" fill="#064E3B" stroke={p} strokeWidth="1.8" />
            <rect x="62" y="48" width="16" height="9" rx="2.5" fill="#064E3B" stroke={p} strokeWidth="1.8" />
            <line x1="58" y1="52" x2="62" y2="52" stroke={p} strokeWidth="1.8" />
            <line x1="45" y1="52" x2="54" y2="52" stroke={a} strokeWidth="2" />
            <line x1="65" y1="52" x2="74" y2="52" stroke={a} strokeWidth="2" />
          </>
        );

      case "fantasy-elf":
        return (
          <>
            {/* Emerald & gold tunic */}
            <path d="M16 120C20 88 36 80 60 80C84 80 100 88 104 120Z" fill="#065F46" stroke={s} strokeWidth="2.4" />
            <path d="M45 81L60 100L75 81" stroke={s} strokeWidth="2.2" fill="none" />
            {/* Pointed elf ears */}
            <path d="M40 50L24 41L36 58Z" fill="#F5D0BE" stroke={p} strokeWidth="1.4" />
            <path d="M80 50L96 41L84 58Z" fill="#F5D0BE" stroke={p} strokeWidth="1.4" />
            {/* Face & flowing hair */}
            <rect x="54" y="69" width="12" height="13" rx="5" fill="#F5D0BE" />
            <circle cx="60" cy="53" r="19" fill="#FAD7C6" />
            <path d="M39 51C39 30 50 24 60 24C70 24 81 30 81 51C76 39 67 36 60 39C53 36 44 39 39 51Z" fill="#A7F3D0" />
            {/* Golden circlet */}
            <path d="M42 40Q60 35 78 40" stroke={s} strokeWidth="2.6" fill="none" />
            <polygon points="60,33 64,39 60,44 56,39" fill={p} />
            {/* Bright emerald eyes */}
            <circle cx="52" cy="53" r="2.8" fill="#047857" />
            <circle cx="68" cy="53" r="2.8" fill="#047857" />
            <path d="M55 62Q60 65 65 62" stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case "fox-companion":
        return (
          <>
            {/* Cyan cyber scarf */}
            <path d="M22 120C25 90 38 82 60 82C82 82 95 90 98 120Z" fill="#EA580C" stroke={s} strokeWidth="2.2" />
            <rect x="38" y="76" width="44" height="12" rx="6" fill="#0891B2" stroke={s} strokeWidth="2" />
            {/* Pointed fox ears */}
            <path d="M36 45L28 18L50 32Z" fill="#EA580C" stroke="#FDBA74" strokeWidth="1.8" />
            <path d="M35 40L31 24L45 33Z" fill="#7C2D12" />
            <path d="M84 45L92 18L70 32Z" fill="#EA580C" stroke="#FDBA74" strokeWidth="1.8" />
            <path d="M85 40L89 24L75 33Z" fill="#7C2D12" />
            {/* Fox face & fluffy cheeks */}
            <ellipse cx="60" cy="54" rx="23" ry="20" fill="#F97316" />
            <path d="M37 56Q48 53 60 66Q72 53 83 56Q77 73 60 75Q43 73 37 56Z" fill="#FFF7ED" />
            {/* Bright curious eyes & nose */}
            <circle cx="50" cy="51" r="3.4" fill="#0F172A" />
            <circle cx="70" cy="51" r="3.4" fill="#0F172A" />
            <circle cx="51" cy="50" r="1.2" fill="#FFFFFF" />
            <circle cx="71" cy="50" r="1.2" fill="#FFFFFF" />
            <polygon points="56,61 64,61 60,66" fill="#1E293B" />
          </>
        );

      case "samurai-coder":
        return (
          <>
            {/* Samurai armor plates */}
            <path d="M14 120C18 86 35 78 60 78C85 78 102 86 106 120Z" fill="#4C0519" stroke={p} strokeWidth="2.4" />
            <path d="M36 86H84M40 96H80" stroke={s} strokeWidth="2.2" />
            {/* Topknot + kabuto crest */}
            <circle cx="60" cy="21" r="7" fill="#0F172A" />
            <path d="M34 45C34 29 45 23 60 23C75 23 86 29 86 45L82 65Q60 75 38 65Z" fill="#1E1B4B" stroke={p} strokeWidth="2" />
            {/* Crescent crest */}
            <path d="M44 26L60 35L76 26L62 39H58Z" fill="#FBBF24" />
            {/* Glowing cyber face mask */}
            <path d="M41 56H79L73 72Q60 76 47 72Z" fill="#881337" stroke={p} strokeWidth="1.6" />
            <path d="M45 48L55 51L47 53Z" fill={a} />
            <path d="M75 48L65 51L73 53Z" fill={a} />
          </>
        );

      case "robot-girl":
        return (
          <>
            {/* Sleek pearl chassis */}
            <path d="M18 120C22 88 37 81 60 81C83 81 98 88 102 120Z" fill="#F1F5F9" stroke={p} strokeWidth="2.4" />
            <circle cx="60" cy="96" r="5" fill={s} />
            {/* Side audio pods */}
            <rect x="29" y="41" width="8" height="20" rx="4" fill={p} />
            <rect x="83" y="41" width="8" height="20" rx="4" fill={p} />
            {/* Head */}
            <rect x="36" y="27" width="48" height="47" rx="22" fill="#F8FAFC" stroke={s} strokeWidth="2.4" />
            <path d="M39 40Q60 28 81 40C79 30 41 30 39 40Z" fill={p} opacity="0.85" />
            {/* Expressive visor screen */}
            <rect x="42" y="41" width="36" height="22" rx="10" fill="#0F172A" />
            <circle cx="52" cy="52" r="4" fill={s} />
            <circle cx="68" cy="52" r="4" fill={s} />
            <circle cx="53.5" cy="50.5" r="1.4" fill="#FFFFFF" />
            <circle cx="69.5" cy="50.5" r="1.4" fill="#FFFFFF" />
          </>
        );

      case "robot-boy":
        return (
          <>
            {/* Cobalt mecha chassis */}
            <path d="M18 120C22 88 37 81 60 81C83 81 98 88 102 120Z" fill="#1E3A8A" stroke={p} strokeWidth="2.4" />
            <rect x="52" y="92" width="16" height="12" rx="3" fill={p} opacity="0.8" />
            {/* Antenna fin */}
            <rect x="57.5" y="13" width="5" height="14" rx="2.5" fill={p} />
            {/* Angular bot head */}
            <rect x="34" y="27" width="52" height="48" rx="15" fill="#1E40AF" stroke={p} strokeWidth="2.4" />
            <rect x="40" y="38" width="40" height="21" rx="8" fill="#020617" stroke={a} strokeWidth="1.5" />
            <rect x="46" y="45" width="9" height="7" rx="2.5" fill={a} />
            <rect x="65" y="45" width="9" height="7" rx="2.5" fill={a} />
            <rect x="50" y="64" width="20" height="3.5" rx="1.75" fill={s} />
          </>
        );

      case "neon-knight":
        return (
          <>
            {/* Armored shoulders */}
            <path d="M15 120C19 86 35 78 60 78C85 78 101 86 105 120Z" fill="#172554" stroke={p} strokeWidth="2.5" />
            <path d="M51 90L45 97L51 104M69 90L75 97L69 104" stroke={p} strokeWidth="2.4" strokeLinecap="round" />
            {/* Plumed knight crest */}
            <path d="M55 15Q65 11 71 25H53Z" fill={p} />
            <path d="M35 45C35 28 46 21 60 21C74 21 85 28 85 45V60C85 70 73 77 60 77C47 77 35 70 35 60Z" fill="#0F172A" stroke={p} strokeWidth="2.4" />
            {/* Glowing T-visor */}
            <path d="M42 44H78V51H63V65H57V51H42Z" fill="#020617" stroke={s} strokeWidth="1.6" />
            <rect x="45" y="46" width="10" height="3.5" rx="1.5" fill={a} />
            <rect x="65" y="46" width="10" height="3.5" rx="1.5" fill={a} />
          </>
        );

      case "alien-explorer":
        return (
          <>
            {/* Bio-suit shoulders */}
            <path d="M16 120C20 88 36 80 60 80C84 80 100 88 104 120Z" fill="#115E59" stroke={s} strokeWidth="2.4" />
            <circle cx="60" cy="98" r="6" fill={p} />
            {/* Starry antennae */}
            <line x1="46" y1="29" x2="38" y2="15" stroke={p} strokeWidth="2.4" />
            <circle cx="37" cy="14" r="3.8" fill={a} />
            <line x1="74" y1="29" x2="82" y2="15" stroke={p} strokeWidth="2.4" />
            <circle cx="83" cy="14" r="3.8" fill={a} />
            {/* Alien head */}
            <path d="M37 47C37 30 48 24 60 24C72 24 83 30 83 47C83 62 70 75 60 75C50 75 37 62 37 47Z" fill="#5EEAD4" stroke={p} strokeWidth="2" />
            {/* Large cosmic galaxy eyes */}
            <ellipse cx="49" cy="49" rx="6.5" ry="8" fill="#0F172A" />
            <ellipse cx="71" cy="49" rx="6.5" ry="8" fill="#0F172A" />
            <circle cx="47" cy="46" r="2.2" fill="#FFFFFF" />
            <circle cx="69" cy="46" r="2.2" fill="#FFFFFF" />
            <path d="M55 62Q60 66 65 62" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case "ice-mage":
        return (
          <>
            {/* Frost crystal mantle */}
            <path d="M15 120C19 86 35 78 60 78C85 78 101 86 105 120Z" fill="#164E63" stroke={p} strokeWidth="2.4" />
            <polygon points="60,84 66,95 60,106 54,95" fill={p} />
            {/* Flowing frosted hair */}
            <path d="M34 55C34 28 46 21 60 21C74 21 86 28 86 55L82 78H38Z" fill="#E0F2FE" />
            <circle cx="60" cy="52" r="18" fill="#FCE7DF" />
            <path d="M40 44C45 31 75 31 80 44C71 37 49 37 40 44Z" fill="#BAE6FD" />
            {/* Crystal tiara */}
            <polygon points="60,23 64,33 56,33" fill={p} />
            <polygon points="48,28 52,35 46,35" fill={s} />
            <polygon points="72,28 74,35 68,35" fill={s} />
            {/* Ice blue eyes */}
            <circle cx="52" cy="52" r="2.9" fill="#0284C7" />
            <circle cx="68" cy="52" r="2.9" fill="#0284C7" />
            <path d="M55 61Q60 64 65 61" stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case "fire-mage":
        return (
          <>
            {/* Ember mantle */}
            <path d="M15 120C19 86 35 78 60 78C85 78 101 86 105 120Z" fill="#7C2D12" stroke={p} strokeWidth="2.4" />
            <path d="M47 82L60 99L73 82" stroke={a} strokeWidth="2.4" fill="none" />
            {/* Flame-spiky crimson hair */}
            <path d="M34 49L28 31L43 34L49 17L60 27L71 16L76 34L91 30L85 49Z" fill="#DC2626" />
            <circle cx="60" cy="53" r="18" fill="#F5C7AE" />
            <path d="M42 46Q60 35 78 46L67 35L60 40L53 35Z" fill="#EF4444" />
            {/* Glowing ember eyes */}
            <path d="M46 50L56 52L48 55Z" fill="#F59E0B" />
            <path d="M74 50L64 52L72 55Z" fill="#F59E0B" />
            <path d="M54 62Q60 66 66 62" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case "cyberpunk-girl":
        return (
          <>
            {/* Cropped neon tech jacket */}
            <path d="M16 120C20 88 35 80 60 80C85 80 100 88 104 120Z" fill="#1E1B4B" stroke={p} strokeWidth="2.4" />
            <path d="M44 82V106M76 82V106" stroke={s} strokeWidth="2.4" />
            {/* Pink-cyan asymmetric bob hair */}
            <path d="M35 55C34 29 46 21 60 21C76 21 86 31 85 57L79 70H41Z" fill="#EC4899" />
            <circle cx="60" cy="53" r="17" fill="#F8D2C0" />
            <path d="M41 47C45 31 73 29 80 49C71 39 54 37 41 47Z" fill="#F472B6" />
            {/* Holo hairclip & visor shades */}
            <rect x="70" y="34" width="9" height="4" rx="2" fill={s} />
            <path d="M42 48H78L75 56H63L60 53L57 56H45Z" fill="#06B6D4" opacity="0.88" stroke={a} strokeWidth="1.4" />
            <path d="M55 62Q60 65 65 62" stroke="#9D174D" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case "cyberpunk-boy":
        return (
          <>
            {/* High-collar cyber bomber */}
            <path d="M16 120C20 88 35 80 60 80C85 80 100 88 104 120Z" fill="#1E1B4B" stroke={p} strokeWidth="2.4" />
            <path d="M39 76H81L77 92H43Z" fill="#0F172A" stroke={s} strokeWidth="2" />
            {/* Face & purple undercut hair */}
            <circle cx="60" cy="53" r="18" fill="#EDC1AA" />
            <path d="M39 45L45 25L57 29L65 21L75 30L82 43C72 36 49 36 39 45Z" fill="#7C3AED" />
            {/* Single-eye AR cyber monocle */}
            <circle cx="52" cy="52" r="2.7" fill="#0F172A" />
            <rect x="61" y="46" width="16" height="10" rx="3" fill="#06B6D4" opacity="0.8" stroke={s} strokeWidth="1.6" />
            <path d="M54 62Q60 65 66 62" stroke="#7C2D12" strokeWidth="1.9" strokeLinecap="round" />
          </>
        );

      case "golden-champion":
      default:
        return (
          <>
            {/* Winged golden champion cloak */}
            <path d="M12 120C16 84 32 76 60 76C88 76 104 84 108 120Z" fill="#78350F" stroke={p} strokeWidth="2.6" />
            <polygon points="60,84 69,96 60,108 51,96" fill={s} stroke={a} strokeWidth="1.6" />
            {/* Sovereign Golden Crown */}
            <path d="M37 35L42 15L53 26L60 12L67 26L78 15L83 35Z" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.8" />
            {/* Radiant Sovereign Helm / Visor */}
            <path d="M36 47C36 33 46 28 60 28C74 28 84 33 84 47V61C84 70 72 77 60 77C48 77 36 70 36 61Z" fill="#1E1B4B" stroke={p} strokeWidth="2.4" />
            <rect x="42" y="45" width="36" height="12" rx="5" fill="#020617" stroke={p} strokeWidth="1.6" />
            {/* Twin blazing star eyes */}
            <circle cx="51" cy="51" r="3.4" fill={a} />
            <circle cx="69" cy="51" r="3.4" fill={s} />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className="h-full w-full"
      role="img"
      aria-label={`${avatar.name} — ${avatar.rarity} character avatar`}
    >
      <defs>
        <radialGradient id={gradBg} cx="50%" cy="35%" r="60%">
          <stop stopColor={p} stopOpacity="0.32" />
          <stop offset="0.65" stopColor={s} stopOpacity="0.14" />
          <stop offset="1" stopColor="#050816" stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={gradOutfit} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop stopColor={p} />
          <stop offset="1" stopColor={s} />
        </linearGradient>
        <linearGradient id={gradWing} x1="0" y1="20" x2="120" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBBF24" stopOpacity="0.9" />
          <stop offset="0.55" stopColor={p} stopOpacity="0.85" />
          <stop offset="1" stopColor={s} stopOpacity="0.7" />
        </linearGradient>
      </defs>

      <rect width="120" height="120" fill={`url(#${gradBg})`} />
      <circle cx="60" cy="60" r="54" stroke={`url(#${gradOutfit})`} strokeWidth="1.2" opacity="0.35" />

      {/* Stage 5 (Legendary): Luminous mythic back wings & rising plasma particles */}
      {stageNumber >= 5 && (
        <g opacity="0.92">
          <path
            d="M28 84L6 52L18 46L34 68L14 33L28 32L44 65Z"
            fill={`url(#${gradWing})`}
            stroke="#FEF08A"
            strokeWidth="1.1"
          />
          <path
            d="M92 84L114 52L102 46L86 68L106 33L92 32L76 65Z"
            fill={`url(#${gradWing})`}
            stroke="#FEF08A"
            strokeWidth="1.1"
          />
        </g>
      )}

      {/* Stage 4+ (Master & Legendary): Orbiting holographic aura halo behind character */}
      {stageNumber >= 4 && (
        <g>
          <motion.ellipse
            cx="60"
            cy="56"
            rx="47"
            ry="20"
            stroke={stageNumber >= 5 ? "#FBBF24" : p}
            strokeWidth="1.6"
            strokeDasharray="6 4"
            opacity="0.7"
            transform="rotate(-14 60 56)"
            animate={
              animateAura
                ? { opacity: [0.45, 0.9, 0.45], strokeWidth: [1.3, 2.2, 1.3] }
                : undefined
            }
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          />
          <ellipse
            cx="60"
            cy="56"
            rx="47"
            ry="20"
            stroke={s}
            strokeWidth="1.1"
            opacity="0.45"
            transform="rotate(14 60 56)"
          />
        </g>
      )}

      {/* Base Hero Character Portrait */}
      {renderCharacterTraits()}

      {/* Stage 2+ (Skilled+): Tactical cyber collar trim & side earpiece flare */}
      {stageNumber >= 2 && (
        <g>
          <path
            d="M27 93L39 83M93 93L81 83"
            stroke={a}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <circle cx="34" cy="52" r="2.6" fill={p} stroke="#FFFFFF" strokeWidth="0.8" />
          <circle cx="86" cy="52" r="2.6" fill={s} stroke="#FFFFFF" strokeWidth="0.8" />
        </g>
      )}

      {/* Stage 3+ (Elite+): Glowing sculpted shoulder pauldrons & chest reactor core */}
      {stageNumber >= 3 && (
        <g>
          <path
            d="M15 95C19 82 29 77 41 81L34 98L15 95Z"
            fill="#0F172A"
            stroke={p}
            strokeWidth="1.8"
          />
          <path
            d="M105 95C101 82 91 77 79 81L86 98L105 95Z"
            fill="#0F172A"
            stroke={s}
            strokeWidth="1.8"
          />
          <polygon
            points="60,89 67,97 60,105 53,97"
            fill={a}
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* Stage 4+ (Master+): Floating arcane runes around character silhouette */}
      {stageNumber >= 4 && (
        <g>
          <polygon points="18,38 22,33 26,38 22,43" fill={a} opacity="0.85" />
          <polygon points="94,38 98,33 102,38 98,43" fill={s} opacity="0.85" />
        </g>
      )}

      {/* Stage 5 (Legendary): Floating starlight crown + rising cosmic particles */}
      {stageNumber >= 5 && (
        <g>
          <path
            d="M60 3L63 10L70 11L64 15L66 22L60 18L54 22L56 15L50 11L57 10Z"
            fill="#FEF08A"
            stroke="#F59E0B"
            strokeWidth="1"
          />
          {animateAura ? (
            <>
              <motion.circle
                cx="24"
                cy="74"
                r="2.2"
                fill="#FDE047"
                animate={{ cy: [76, 28, 76], opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 2.8, repeat: Infinity }}
              />
              <motion.circle
                cx="96"
                cy="68"
                r="2.2"
                fill={a}
                animate={{ cy: [70, 24, 70], opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 3.1, delay: 0.5, repeat: Infinity }}
              />
            </>
          ) : (
            <>
              <circle cx="24" cy="54" r="2" fill="#FDE047" />
              <circle cx="96" cy="50" r="2" fill={a} />
            </>
          )}
        </g>
      )}
    </svg>
  );
}

export function GamingAvatar({
  avatarId,
  evolutionStage,
  completedLevels,
  size = "md",
  shape = "circle",
  className = "",
}: GamingAvatarProps) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const avatar = resolveCharacterAvatar(avatarId);
  const stageMeta = evolutionStage
    ? getEvolutionStageById(evolutionStage)
    : resolveEvolutionStage(completedLevels ?? 0);

  const rarityStyle = RARITY_CONFIG[avatar.rarity];
  const hasMythicGlow =
    avatar.rarity === "Legendary" || stageMeta.stageNumber >= 5;
  const animateAura =
    !prefersReduced && (size === "lg" || size === "xl" || size === "md");

  const shapeClass = shape === "circle" ? "rounded-full" : "rounded-2xl";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border-2 bg-[#070b1e] ${SIZE_CLASSES[size]} ${shapeClass} ${
        stageMeta.stageNumber >= 5 ? "border-amber-300/85" : rarityStyle.ringCls
      } ${className}`}
      style={{
        boxShadow:
          stageMeta.stageNumber >= 5
            ? "0 0 36px -4px rgba(251, 191, 36, 0.85)"
            : stageMeta.stageNumber === 4
              ? "0 0 28px -5px rgba(168, 85, 247, 0.78)"
              : rarityStyle.glowCss,
      }}
    >
      {/* Animated shimmering outer ring for Legendary rarity or Legendary Evolution */}
      {hasMythicGlow && !prefersReduced && (
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className={`pointer-events-none absolute -inset-[2px] ${shapeClass} opacity-65`}
          style={{
            background:
              "conic-gradient(from 0deg, rgba(251,191,36,0.9), rgba(34,211,238,0.45), rgba(168,85,247,0.75), rgba(251,191,36,0.9))",
          }}
        />
      )}

      <div className={`relative z-10 h-full w-full overflow-hidden ${shapeClass} bg-[#060a1b]`}>
        <CharacterArtwork
          avatar={avatar}
          stageNumber={stageMeta.stageNumber}
          animateAura={animateAura}
          uid={uid}
        />
      </div>
    </div>
  );
}
