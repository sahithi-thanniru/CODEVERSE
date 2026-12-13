"use client";

import { motion } from "framer-motion";
import { Flame, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { useState } from "react";

interface AuraPreset {
  id: string;
  label: string;
  world: string;
  code: string;
  reward: string;
  primaryHex: string;
  secondaryHex: string;
  badgeClass: string;
}

const AURA_PRESETS: AuraPreset[] = [
  {
    id: "python",
    label: "Python",
    world: "Serpent Spire • Mission 04",
    code: "def defeat_boss(xp): return xp * 2",
    reward: "+250 XP • +80 Coins",
    primaryHex: "#22D3EE",
    secondaryHex: "#A855F7",
    badgeClass: "border-cyan-400/40 bg-cyan-400/15 text-cyan-200",
  },
  {
    id: "js",
    label: "JS",
    world: "Neon Nexus • Mission 10",
    code: "await portal.unlock('BossTier1');",
    reward: "+400 XP • Boss Key",
    primaryHex: "#38BDF8",
    secondaryHex: "#C084FC",
    badgeClass: "border-purple-400/40 bg-purple-400/15 text-purple-200",
  },
  {
    id: "ai",
    label: "AI",
    world: "Neural Horizon • Boss Gate",
    code: "agent.optimize(reward_policy=True)",
    reward: "+600 XP • Cyber Visor",
    primaryHex: "#A855F7",
    secondaryHex: "#22D3EE",
    badgeClass: "border-indigo-400/40 bg-indigo-400/15 text-indigo-200",
  },
];

export function HeroCharacterIllustration() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = AURA_PRESETS[activeIndex];

  return (
    <div className="relative mx-auto w-full max-w-[520px] select-none">
      {/* Ambient radial halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full opacity-60 blur-3xl transition-colors duration-500"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${active.primaryHex}33, ${active.secondaryHex}28 45%, transparent 72%)`,
        }}
      />

      {/* Main arena stage card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b1128]/90 p-5 sm:p-7 shadow-[0_28px_80px_-24px_rgba(6,182,212,0.35),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl">
        <div className="bg-cyber-grid pointer-events-none absolute inset-0 opacity-45" />

        {/* Top HUD row */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#070b1c]/85 px-3 py-1.5 text-xs font-medium text-slate-200">
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-mono tracking-wider">CYBER KNIGHT • LVL 18</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200">
            <Flame className="h-3.5 w-3.5 text-cyan-300" />
            <span>14d Streak</span>
          </div>
        </div>

        {/* Central animated character + orbital rings */}
        <div className="relative z-10 my-5 flex h-[270px] sm:h-[300px] items-center justify-center">
          {/* Outer rotating rune ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute h-64 w-64 sm:h-72 sm:w-72 rounded-full border border-dashed border-cyan-400/25"
          />

          {/* Inner counter-rotating arc */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute h-48 w-48 sm:h-56 sm:w-56 rounded-full border border-purple-400/30 border-t-cyan-400/70 border-r-transparent"
          />

          {/* Floating syntax chips */}
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-2 top-8 sm:left-5 rounded-xl border border-cyan-400/30 bg-[#0d1533]/90 px-3 py-1.5 font-mono text-xs text-cyan-300 shadow-[0_0_20px_-6px_rgba(34,211,238,0.5)]"
          >
            {"{ xp: +250 }"}
          </motion.div>

          <motion.div
            animate={{ y: [6, -6, 6] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute right-2 top-14 sm:right-4 rounded-xl border border-purple-400/35 bg-[#12163a]/90 px-3 py-1.5 font-mono text-xs text-purple-200 shadow-[0_0_20px_-6px_rgba(168,85,247,0.55)]"
          >
            {"<BossStage />"}
          </motion.div>

          {/* Animated Cyber-Coder Character SVG */}
          <motion.div
            animate={{ y: [-7, 7, -7] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-10 flex items-center justify-center"
          >
            <svg
              viewBox="0 0 240 240"
              className="h-56 w-56 sm:h-64 sm:w-64 drop-shadow-[0_16px_32px_rgba(34,211,238,0.22)]"
              fill="none"
              aria-label="Animated CODEVERSE cyber-coder hero character"
            >
              <defs>
                <linearGradient id="armorGrad" x1="60" y1="45" x2="180" y2="210" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#1E295A" />
                  <stop offset="1" stopColor="#0B1026" />
                </linearGradient>
                <linearGradient id="neonStroke" x1="50" y1="30" x2="195" y2="205" gradientUnits="userSpaceOnUse">
                  <stop stopColor={active.primaryHex} />
                  <stop offset="1" stopColor={active.secondaryHex} />
                </linearGradient>
                <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                  <stop stopColor={active.primaryHex} stopOpacity="0.95" />
                  <stop offset="1" stopColor={active.secondaryHex} stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Energy pedestal shadow */}
              <ellipse cx="120" cy="212" rx="68" ry="12" fill="url(#coreGlow)" opacity="0.45" />
              <ellipse cx="120" cy="212" rx="54" ry="7" stroke="url(#neonStroke)" strokeWidth="1.5" strokeDasharray="5 5" />

              {/* Cyber Cloak / Cape */}
              <path
                d="M74 114L50 186L88 176L120 192L152 176L190 186L166 114"
                fill="#0D1330"
                stroke="url(#neonStroke)"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />

              {/* Torso Armor */}
              <path
                d="M84 112C84 102 96 96 120 96C144 96 156 102 156 112L164 168C164 178 144 186 120 186C96 186 76 178 76 168L84 112Z"
                fill="url(#armorGrad)"
                stroke="url(#neonStroke)"
                strokeWidth="2"
              />

              {/* Chest Code Core Emblem */}
              <polygon
                points="120,116 138,127 138,149 120,160 102,149 102,127"
                fill="#070B1C"
                stroke="url(#neonStroke)"
                strokeWidth="2"
              />
              <path
                d="M114 132L108 138L114 144M126 132L132 138L126 144M122 130L118 146"
                stroke={active.primaryHex}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Shoulder Pauldrons */}
              <path
                d="M66 114C66 100 80 94 94 102L88 124L66 118V114Z"
                fill="#16204A"
                stroke={active.primaryHex}
                strokeWidth="1.8"
              />
              <path
                d="M174 114C174 100 160 94 146 102L152 124L174 118V114Z"
                fill="#16204A"
                stroke={active.secondaryHex}
                strokeWidth="1.8"
              />

              {/* Head / Cyber Helmet & Hood */}
              <path
                d="M86 64C86 42 102 30 120 30C138 30 154 42 154 64V84C154 96 139 104 120 104C101 104 86 96 86 84V64Z"
                fill="url(#armorGrad)"
                stroke="url(#neonStroke)"
                strokeWidth="2.2"
              />
              {/* Headset side emitters */}
              <rect x="78" y="58" width="9" height="24" rx="4.5" fill="#1E295A" stroke={active.primaryHex} strokeWidth="1.8" />
              <rect x="153" y="58" width="9" height="24" rx="4.5" fill="#1E295A" stroke={active.secondaryHex} strokeWidth="1.8" />

              {/* Glowing Cyber Visor */}
              <rect
                x="93"
                y="56"
                width="54"
                height="24"
                rx="10"
                fill="#060A18"
                stroke="url(#neonStroke)"
                strokeWidth="1.8"
              />
              {/* Visor eyes / code brackets */}
              <motion.g
                animate={{ opacity: [0.75, 1, 0.75] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <rect x="103" y="64" width="12" height="5" rx="2.5" fill={active.primaryHex} />
                <rect x="125" y="64" width="12" height="5" rx="2.5" fill={active.secondaryHex} />
              </motion.g>

              {/* Levitating Holographic Code Cube */}
              <motion.g
                animate={{ y: [-4, 4, -4] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              >
                <circle cx="120" cy="184" r="22" fill="url(#coreGlow)" opacity="0.45" />
                <path
                  d="M120 168L135 176.5V193.5L120 202L105 193.5V176.5L120 168Z"
                  fill="#0B1330"
                  stroke="url(#neonStroke)"
                  strokeWidth="2"
                />
                <path
                  d="M105 176.5L120 185L135 176.5M120 185V202"
                  stroke={active.primaryHex}
                  strokeWidth="1.5"
                />
              </motion.g>
            </svg>
          </motion.div>
        </div>

        {/* Interactive Mission Console Footer */}
        <div className="relative z-10 rounded-2xl border border-white/10 bg-[#060a19]/90 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Terminal className="h-3.5 w-3.5 text-cyan-400" />
              <span className="font-medium">{active.world}</span>
            </div>

            <div className="flex items-center gap-1" role="tablist" aria-label="Preview world aura">
              {AURA_PRESETS.map((preset, idx) => (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                    idx === activeIndex
                      ? preset.badgeClass + " border"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <code className="font-mono text-xs text-cyan-200 truncate">
              {active.code}
            </code>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-purple-300">
              <Sparkles className="h-3 w-3 text-cyan-300" />
              {active.reward}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
