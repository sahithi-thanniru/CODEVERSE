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
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]">
            Character Collection ({CHARACTER_AVATARS.length} Heroes)
          </p>
          <p className="mt-0.5 text-xs text-[var(--cv-muted)]">
            Preview characters, unlock rare tiers with Coins, or equip unlocked heroes immediately.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 px-3.5 py-1.5 font-mono text-xs font-semibold text-amber-800">
          <Coins className="h-3.5 w-3.5 text-amber-700" />
          {coins} Coins Balance
        </span>
      </div>

      {/* Larger Live Selected/Preview Card */}
      <div
        className={`relative overflow-hidden border bg-[var(--cv-ivory)] p-5 ${
          previewCharacter.rarity === "Legendary"
            ? "border-amber-300"
            : previewCharacter.rarity === "Epic"
              ? "border-[var(--cv-rose)]"
              : "border-[var(--cv-border)]"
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
                  className={`inline-flex items-center gap-1 border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${previewRarity.badgeCls}`}
                >
                  {previewCharacter.rarity === "Legendary" && (
                    <Crown className="h-3 w-3 text-amber-700" />
                  )}
                  {previewCharacter.rarity}
                </span>
                <span
                  className={`border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    EVOLUTION_STAGES.find((s) => s.id === previewStageId)?.badgeCls ??
                    currentEvolution.badgeCls
                  }`}
                >
                  {EVOLUTION_STAGES.find((s) => s.id === previewStageId)?.title ??
                    currentEvolution.title}{" "}
                  Form
                </span>
                {isPreviewEquipped && (
                  <span className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                    <Check className="h-3 w-3" />
                    EQUIPPED
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-serif text-2xl font-normal text-[var(--cv-text)]">
                {previewCharacter.name}
              </h3>
              <p className="font-mono text-xs text-[var(--cv-rose)]">
                {previewCharacter.role}
              </p>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--cv-muted)]">
                {previewCharacter.tagline}
              </p>

              {/* Preview Evolution Forms */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                {EVOLUTION_STAGES.map((st) => {
                  const stageUnlocked = completedLevelsCount >= st.minLevels;
                  const activePreview = previewStageId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setPreviewStageId(st.id)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-xs border px-2 py-1 font-mono text-[10px] font-semibold transition-colors ${
                        activePreview
                          ? "border-[var(--cv-sage)] bg-[var(--cv-sage)] text-white"
                          : stageUnlocked
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-[var(--cv-rose)]"
                            : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)] hover:text-[var(--cv-text)]"
                      }`}
                    >
                      {!stageUnlocked && <Lock className="h-2.5 w-2.5 text-amber-700" />}
                      <span>{st.title}</span>
                      <span className="opacity-75">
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
                    <p className="mt-1.5 font-mono text-[10px] text-amber-800">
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
                className={`inline-flex items-center gap-2 rounded-xs px-5 py-2.5 text-xs font-medium uppercase tracking-wider transition-colors ${
                  isPreviewEquipped
                    ? "cursor-default border border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "cursor-pointer border border-[var(--cv-sage)] bg-[var(--cv-sage)] text-white hover:bg-[var(--cv-sage-hover)]"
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
                  className={`inline-flex items-center gap-2 rounded-xs px-5 py-2.5 text-xs font-medium uppercase tracking-wider transition-colors ${
                    canAfford
                      ? "cursor-pointer border border-amber-700 bg-amber-700 text-white hover:bg-amber-800"
                      : "cursor-not-allowed border border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)] opacity-70"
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
                  <p className="font-mono text-[10px] text-amber-800">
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
          className="flex items-center gap-2 border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{armoryError}</span>
        </div>
      )}

      {armoryStatus && (
        <div
          role="status"
          className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800"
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
              className={`cursor-pointer rounded-xs border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                active
                  ? "border-[var(--cv-sage)] bg-[var(--cv-sage)] text-white"
                  : "border-[var(--cv-border)] bg-[var(--cv-ivory)] text-[var(--cv-muted)] hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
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
              whileHover={prefersReduced ? undefined : { y: -2 }}
              transition={{ duration: 0.16 }}
              onClick={() => {
                setArmoryError(null);
                setArmoryStatus(null);
                setPreviewId(item.id);
              }}
              className={`group relative flex cursor-pointer flex-col items-center overflow-hidden border p-3.5 text-center transition-colors ${
                selectedForPreview
                  ? isLegendary
                    ? "border-amber-500 bg-amber-50"
                    : "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)]"
                  : equipped
                    ? "border-emerald-300 bg-emerald-50/70"
                    : isLegendary
                      ? "border-amber-200 bg-[var(--cv-surface)] hover:border-amber-400"
                      : "border-[var(--cv-border)] bg-[var(--cv-surface)] hover:border-[var(--cv-rose)]"
              }`}
            >
              {equipped && (
                <span className="absolute right-2 top-2 border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-800">
                  ACTIVE
                </span>
              )}

              <GamingAvatar
                avatarId={item.id}
                evolutionStage={currentEvolution.id}
                size="md"
              />

              <span className="mt-2.5 font-serif text-sm font-normal text-[var(--cv-text)]">
                {item.name}
              </span>
              <span className="text-[10px] text-[var(--cv-muted)]">{item.role}</span>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
                <span
                  className={`border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${rarityStyle.badgeCls}`}
                >
                  {item.rarity}
                </span>

                {!unlocked ? (
                  <span className="inline-flex items-center gap-1 border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[9px] font-semibold text-amber-800">
                    <Lock className="h-2.5 w-2.5" />
                    {item.costCoins}
                  </span>
                ) : item.costCoins === 0 ? (
                  <span className="border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-2 py-0.5 font-mono text-[9px] text-[var(--cv-muted)]">
                    Free
                  </span>
                ) : (
                  <span className="border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[9px] text-emerald-800">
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
