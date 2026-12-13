"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Coins,
  Crown,
  Loader2,
  Lock,
  Sparkles,
  Unlock,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  equipCharacterAvatarAction,
  unlockCharacterAvatarAction,
} from "@/app/actions/settings";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import {
  REWARD_WALLET_SYNC_EVENT,
  type RewardWalletSyncDetail,
} from "@/components/worlds/HeaderWalletBadge";
import {
  CHARACTER_AVATARS,
  RARITY_CONFIG,
  canonicalizeAvatarId,
  isAvatarUnlockedForUser,
  resolveCharacterAvatar,
  type AvatarRarity,
} from "@/data/avatars";
import {
  EVOLUTION_STAGES,
  resolveEvolutionStage,
  type EvolutionStageId,
} from "@/data/evolution";

interface CharacterArmoryProps {
  equippedAvatarId: string;
  initialCoins: number;
  initialUnlockedAvatars?: string[] | null;
  completedLevelsCount?: number;
  onSelectEquipped: (canonicalAvatarId: string) => void;
}

const RARITY_FILTERS: ("All" | AvatarRarity)[] = [
  "All",
  "Common",
  "Rare",
  "Epic",
  "Legendary",
];

export function CharacterArmory({
  equippedAvatarId,
  initialCoins,
  initialUnlockedAvatars,
  completedLevelsCount = 0,
  onSelectEquipped,
}: CharacterArmoryProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();

  const currentEvolution = resolveEvolutionStage(completedLevelsCount);
  const [rarityFilter, setRarityFilter] = useState<"All" | AvatarRarity>("All");
  const [previewId, setPreviewId] = useState(() =>
    canonicalizeAvatarId(equippedAvatarId)
  );
  const [previewStageId, setPreviewStageId] = useState<EvolutionStageId>(
    currentEvolution.id
  );
  const [coins, setCoins] = useState(initialCoins);
  const [unlockedList, setUnlockedList] = useState<string[] | null | undefined>(
    initialUnlockedAvatars
  );
  const [busyAction, setBusyAction] = useState<boolean>(false);
  const [armoryError, setArmoryError] = useState<string | null>(null);
  const [armoryStatus, setArmoryStatus] = useState<string | null>(null);

  const canonicalEquipped = canonicalizeAvatarId(equippedAvatarId);
  const previewCharacter = resolveCharacterAvatar(previewId);
  const previewRarity = RARITY_CONFIG[previewCharacter.rarity];
  const isPreviewUnlocked = isAvatarUnlockedForUser(
    previewCharacter.id,
    unlockedList,
    coins
  );
  const isPreviewEquipped = canonicalEquipped === previewCharacter.id;
  const canAfford = coins >= previewCharacter.costCoins;

  const visibleAvatars =
    rarityFilter === "All"
      ? CHARACTER_AVATARS
      : CHARACTER_AVATARS.filter((c) => c.rarity === rarityFilter);

  const handleEquip = async (targetId: string) => {
    setArmoryError(null);
    setArmoryStatus(null);
    setBusyAction(true);

    try {
      const res = await equipCharacterAvatarAction(targetId);
      if (!res.ok || !res.avatar) {
        setArmoryError(res.error ?? "Unable to equip character.");
        setBusyAction(false);
        return;
      }

      onSelectEquipped(res.avatar);
      setPreviewId(res.avatar);
      if (res.unlockedAvatars) {
        setUnlockedList(res.unlockedAvatars);
      }
      setArmoryStatus(
        `${resolveCharacterAvatar(res.avatar).name} equipped across your CODEVERSE profile.`
      );
      setBusyAction(false);
      router.refresh();
    } catch {
      setArmoryError("Network error while equipping character.");
      setBusyAction(false);
    }
  };

  const handleUnlock = async (targetId: string) => {
    setArmoryError(null);
    setArmoryStatus(null);
    setBusyAction(true);

    try {
      const res = await unlockCharacterAvatarAction(targetId);
      if (!res.ok || !res.avatar) {
        setArmoryError(res.error ?? "Could not unlock character.");
        setBusyAction(false);
        return;
      }

      if (typeof res.remainingCoins === "number") {
        setCoins(res.remainingCoins);
        window.dispatchEvent(
          new CustomEvent<RewardWalletSyncDetail>(REWARD_WALLET_SYNC_EVENT, {
            detail: { totalCoins: res.remainingCoins },
          })
        );
      }
      if (res.unlockedAvatars) {
        setUnlockedList(res.unlockedAvatars);
      }
      onSelectEquipped(res.avatar);
      setPreviewId(res.avatar);
      setArmoryStatus(
        res.alreadyUnlocked
          ? `${resolveCharacterAvatar(res.avatar).name} equipped!`
          : `Unlocked ${resolveCharacterAvatar(res.avatar).name} for ${res.costPaid ?? previewCharacter.costCoins} Coins!`
      );
      setBusyAction(false);
      router.refresh();
    } catch {
      setArmoryError("Network error while unlocking character.");
      setBusyAction(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Coin Balance */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
            Character Collection ({CHARACTER_AVATARS.length} Heroes)
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            Preview characters, unlock rare tiers with Coins, or equip unlocked heroes immediately.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1.5 font-mono text-xs font-bold text-amber-200">
          <Coins className="h-3.5 w-3.5 text-amber-300" />
          {coins} Coins Balance
        </span>
      </div>

      {/* Larger Live Selected/Preview Card */}
      <div
        className={`relative overflow-hidden rounded-2xl border bg-[#060b1d]/95 p-5 ${
          previewCharacter.rarity === "Legendary"
            ? "border-amber-300/60 shadow-[0_0_40px_-14px_rgba(251,191,36,0.55)]"
            : previewCharacter.rarity === "Epic"
              ? "border-purple-400/50"
              : "border-cyan-400/35"
        }`}
      >
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <GamingAvatar
              avatarId={previewCharacter.id}
              evolutionStage={previewStageId}
              size="xl"
            />

            <div>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${previewRarity.badgeCls}`}
                >
                  {previewCharacter.rarity === "Legendary" && (
                    <Crown className="h-3 w-3 text-amber-300" />
                  )}
                  {previewCharacter.rarity}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    EVOLUTION_STAGES.find((s) => s.id === previewStageId)?.badgeCls ??
                    currentEvolution.badgeCls
                  }`}
                >
                  {EVOLUTION_STAGES.find((s) => s.id === previewStageId)?.title ??
                    currentEvolution.title}{" "}
                  Form
                </span>
                {isPreviewEquipped && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                    <Check className="h-3 w-3" />
                    EQUIPPED
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                {previewCharacter.name}
              </h3>
              <p className="font-mono text-xs text-cyan-300">
                {previewCharacter.role}
              </p>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-300">
                {previewCharacter.tagline}
              </p>

              {/* Preview Evolution Forms (Unlock via Learning Levels — No Coins) */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                {EVOLUTION_STAGES.map((st) => {
                  const stageUnlocked = completedLevelsCount >= st.minLevels;
                  const activePreview = previewStageId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setPreviewStageId(st.id)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[10px] font-semibold transition-all ${
                        activePreview
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                          : stageUnlocked
                            ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200 hover:border-cyan-400/40"
                            : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {!stageUnlocked && <Lock className="h-2.5 w-2.5 text-amber-300" />}
                      <span>{st.title}</span>
                      <span className="opacity-70">
                        ({st.minLevels === 0 ? "0+" : `${st.minLevels}`})
                      </span>
                    </button>
                  );
                })}
              </div>
              {(() => {
                const targetSt = EVOLUTION_STAGES.find(
                  (s) => s.id === previewStageId
                );
                if (targetSt && completedLevelsCount < targetSt.minLevels) {
                  return (
                    <p className="mt-1.5 font-mono text-[10px] text-amber-200/85">
                      Locked Preview: Complete {targetSt.minLevels} learning levels (you have {completedLevelsCount}) — No Coins needed.
                    </p>
                  );
                }
                return null;
              })()}
            </div>
          </div>

          {/* Action Button */}
          <div className="flex shrink-0 flex-col items-center gap-2 sm:items-end">
            {isPreviewUnlocked ? (
              <button
                type="button"
                disabled={busyAction || isPreviewEquipped}
                onClick={() => void handleEquip(previewCharacter.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                  isPreviewEquipped
                    ? "cursor-default border border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                    : "cursor-pointer border border-cyan-300/40 bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.6)] hover:brightness-110"
                }`}
              >
                {busyAction ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isPreviewEquipped ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>{isPreviewEquipped ? "Currently Equipped" : "Select Character"}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={busyAction || !canAfford}
                  onClick={() => void handleUnlock(previewCharacter.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                    canAfford
                      ? "cursor-pointer border border-amber-300/60 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-[0_0_24px_-6px_rgba(251,191,36,0.7)] hover:brightness-110"
                      : "cursor-not-allowed border border-white/15 bg-white/5 text-slate-400 opacity-70"
                  }`}
                >
                  {busyAction ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Unlock className="h-3.5 w-3.5" />
                  )}
                  <span>
                    Unlock for {previewCharacter.costCoins} Coins
                  </span>
                </button>
                {!canAfford && (
                  <p className="font-mono text-[10px] text-amber-200/85">
                    Need {previewCharacter.costCoins - coins} more Coins from levels
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {armoryError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{armoryError}</span>
        </div>
      )}

      {armoryStatus && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3.5 py-2.5 text-xs text-emerald-200"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{armoryStatus}</span>
        </div>
      )}

      {/* Rarity Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {RARITY_FILTERS.map((rarity) => {
          const active = rarityFilter === rarity;
          const count =
            rarity === "All"
              ? CHARACTER_AVATARS.length
              : CHARACTER_AVATARS.filter((c) => c.rarity === rarity).length;
          return (
            <button
              key={rarity}
              type="button"
              onClick={() => setRarityFilter(rarity)}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-[11px] font-semibold transition-all ${
                active
                  ? "border-cyan-400/55 bg-cyan-500/15 text-cyan-200"
                  : "border-white/10 bg-[#060b1d] text-slate-400 hover:text-white"
              }`}
            >
              {rarity} ({count})
            </button>
          );
        })}
      </div>

      {/* Responsive 20-Character Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {visibleAvatars.map((item) => {
          const unlocked = isAvatarUnlockedForUser(item.id, unlockedList, coins);
          const selectedForPreview = previewCharacter.id === item.id;
          const equipped = canonicalEquipped === item.id;
          const rarityStyle = RARITY_CONFIG[item.rarity];
          const isLegendary = item.rarity === "Legendary";

          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={prefersReduced ? undefined : { y: -3, scale: 1.02 }}
              transition={{ duration: 0.18 }}
              onClick={() => {
                setArmoryError(null);
                setArmoryStatus(null);
                setPreviewId(item.id);
              }}
              className={`group relative flex cursor-pointer flex-col items-center overflow-hidden rounded-2xl border p-3.5 text-center transition-all ${
                selectedForPreview
                  ? isLegendary
                    ? "border-amber-300 bg-amber-500/15 shadow-[0_0_28px_-6px_rgba(251,191,36,0.7)]"
                    : "border-cyan-400 bg-cyan-500/15 shadow-[0_0_24px_-6px_rgba(34,211,238,0.65)]"
                  : equipped
                    ? "border-emerald-400/55 bg-emerald-500/10"
                    : isLegendary
                      ? "border-amber-400/35 bg-[#090d24] hover:border-amber-300/70"
                      : "border-white/10 bg-[#070c22] hover:border-purple-400/50"
              }`}
            >
              {equipped && (
                <span className="absolute right-2 top-2 rounded-full border border-emerald-400/45 bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-200">
                  ACTIVE
                </span>
              )}

              <GamingAvatar
                avatarId={item.id}
                evolutionStage={currentEvolution.id}
                size="md"
              />

              <span className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-xs font-bold text-white sm:text-sm">
                {item.name}
              </span>
              <span className="text-[10px] text-slate-400">{item.role}</span>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${rarityStyle.badgeCls}`}
                >
                  {item.rarity}
                </span>

                {!unlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/12 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-200">
                    <Lock className="h-2.5 w-2.5" />
                    {item.costCoins}
                  </span>
                ) : item.costCoins === 0 ? (
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[9px] text-slate-300">
                    Free
                  </span>
                ) : (
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-200">
                    Owned
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
