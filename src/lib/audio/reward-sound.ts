const SOUND_PREF_KEY = "codeverse_reward_sound_enabled";
const SOUND_CONFIG_KEY = "codeverse_sound_config";
const soundListeners = new Set<() => void>();

export interface SoundConfig {
  masterSound: boolean;
  rewardSound: boolean;
  battleSound: boolean;
  volume: number; // 0..100
}

const DEFAULT_SOUND_CONFIG: SoundConfig = {
  masterSound: true,
  rewardSound: true,
  battleSound: true,
  volume: 75,
};

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function getSoundConfig(): SoundConfig {
  if (typeof window === "undefined") return DEFAULT_SOUND_CONFIG;
  try {
    const raw = window.localStorage.getItem(SOUND_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SoundConfig>;
      return {
        masterSound: parsed.masterSound ?? true,
        rewardSound: parsed.rewardSound ?? true,
        battleSound: parsed.battleSound ?? true,
        volume:
          typeof parsed.volume === "number"
            ? Math.max(0, Math.min(100, parsed.volume))
            : 75,
      };
    }
    const legacy = window.localStorage.getItem(SOUND_PREF_KEY);
    if (legacy !== null) {
      return { ...DEFAULT_SOUND_CONFIG, rewardSound: legacy === "true" };
    }
  } catch {
    // Ignore storage access restrictions
  }
  return DEFAULT_SOUND_CONFIG;
}

export function saveSoundConfig(next: SoundConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_CONFIG_KEY, JSON.stringify(next));
    window.localStorage.setItem(
      SOUND_PREF_KEY,
      String(next.masterSound && next.rewardSound)
    );
  } catch {
    // Ignore storage restrictions
  }
  soundListeners.forEach((fn) => fn());
}

export function getRewardSoundEnabled(): boolean {
  const cfg = getSoundConfig();
  return cfg.masterSound && cfg.rewardSound && cfg.volume > 0;
}

export function setRewardSoundEnabled(enabled: boolean): void {
  const cfg = getSoundConfig();
  saveSoundConfig({
    ...cfg,
    masterSound: enabled ? true : cfg.masterSound,
    rewardSound: enabled,
  });
}

export function subscribeSoundPreference(callback: () => void): () => void {
  soundListeners.add(callback);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SOUND_PREF_KEY || e.key === SOUND_CONFIG_KEY) callback();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      soundListeners.delete(callback);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    soundListeners.delete(callback);
  };
}

function getEffectiveGainScale(channel: "reward" | "battle"): number {
  const cfg = getSoundConfig();
  if (!cfg.masterSound || cfg.volume <= 0) return 0;
  if (channel === "reward" && !cfg.rewardSound) return 0;
  if (channel === "battle" && !cfg.battleSound) return 0;
  return cfg.volume / 100;
}

export function playStarChime(starIndex: 1 | 2 | 3): void {
  const vol = getEffectiveGainScale("reward");
  if (vol <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const baseFreqs: Record<1 | 2 | 3, number> = {
      1: 783.99,
      2: 987.77,
      3: 1174.66,
    };
    const freq = baseFreqs[starIndex];

    const oscMain = ctx.createOscillator();
    const oscHarmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    oscMain.type = "triangle";
    oscMain.frequency.setValueAtTime(freq, now);
    oscHarmonic.type = "sine";
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.11 * vol), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    oscMain.connect(gain);
    oscHarmonic.connect(gain);
    gain.connect(ctx.destination);

    oscMain.start(now);
    oscHarmonic.start(now);
    oscMain.stop(now + 0.36);
    oscHarmonic.stop(now + 0.36);
  } catch {
    // Ignore audio context errors silently
  }
}

export function playPerfectClearChord(): void {
  const vol = getEffectiveGainScale("reward");
  if (vol <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [587.33, 783.99, 987.77, 1567.98];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.035;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.06 * vol), start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.52);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.55);
    });
  } catch {
    // Ignore audio context errors silently
  }
}

export function playXpCollectSound(): void {
  const vol = getEffectiveGainScale("reward");
  if (vol <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const steps = [523.25, 659.25, 783.99, 1046.5];
    steps.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.065;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.075 * vol), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // Ignore audio context errors silently
  }
}

export function playCoinCollectSound(): void {
  const vol = getEffectiveGainScale("reward");
  if (vol <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const hits = [0, 0.085, 0.17, 0.255];
    hits.forEach((offset, idx) => {
      const start = now + offset;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const gain = ctx.createGain();

      oscA.type = "triangle";
      oscB.type = "sine";
      oscA.frequency.setValueAtTime(idx % 2 === 0 ? 1318.5 : 1567.98, start);
      oscB.frequency.setValueAtTime(idx % 2 === 0 ? 1975.5 : 2349.32, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.08 * vol), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);

      oscA.connect(gain);
      oscB.connect(gain);
      gain.connect(ctx.destination);

      oscA.start(start);
      oscB.start(start);
      oscA.stop(start + 0.22);
      oscB.stop(start + 0.22);
    });
  } catch {
    // Ignore audio context errors silently
  }
}

export function playBattleHorn(): void {
  const vol = getEffectiveGainScale("battle");
  if (vol <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.09;
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.045 * vol), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  } catch {
    // Ignore audio errors
  }
}

export function playBattleVictory(): void {
  const vol = getEffectiveGainScale("battle");
  if (vol <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.07;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.08 * vol), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.35);
    });
  } catch {
    // Ignore audio errors
  }
}
