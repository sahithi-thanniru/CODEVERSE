"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Coins,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { completeOnboardingAction } from "@/app/actions/onboarding";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import {
  RARITY_CONFIG,
  canonicalizeAvatarId,
  resolveCharacterAvatar,
} from "@/data/avatars";
import {
  EXPERIENCE_LEVELS,
  GAMING_AVATARS,
  ONBOARDING_LANGUAGES,
} from "@/data/onboarding";
import { useUsernameAvailability } from "@/hooks/useUsernameAvailability";
import { createClient } from "@/lib/supabase/client";
import { validateUsername } from "@/lib/validation/auth";
import type { ExperienceLevel } from "@/types/profile";

interface OnboardingWizardProps {
  initialUsername: string;
  initialAvatar: string;
  initialLanguages: string[];
  initialExperience: ExperienceLevel;
  userCoins: number;
  initialError?: string | null;
}

const STEP_LABELS = [
  "Username",
  "Avatar",
  "Languages",
  "Experience",
  "Welcome",
];

export function OnboardingWizard({
  initialUsername,
  initialAvatar,
  initialLanguages,
  initialExperience,
  userCoins,
  initialError = null,
}: OnboardingWizardProps) {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState(initialUsername);
  const [avatar, setAvatar] = useState(
    canonicalizeAvatarId(initialAvatar || "neon-knight")
  );
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(
    initialLanguages.length > 0 ? initialLanguages : ["Python"]
  );
  const [experience, setExperience] = useState<ExperienceLevel>(
    initialExperience || "Beginner"
  );

  const usernameStatus = useUsernameAvailability(username, step === 1);
  const [stepError, setStepError] = useState<string | null>(initialError);
  const [checkingStepOne, setCheckingStepOne] = useState(false);
  const [saving, setSaving] = useState(false);
  const [redirectSeconds, setRedirectSeconds] = useState(3);

  // Automatic redirect after showing Step 5 welcome screen
  useEffect(() => {
    if (step !== 5) return;

    const interval = window.setInterval(() => {
      setRedirectSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const navTimer = window.setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 3000);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(navTimer);
    };
  }, [step, router]);

  const toggleLanguage = (lang: string) => {
    setStepError(null);
    setSelectedLanguages((prev) =>
      prev.includes(lang)
        ? prev.filter((item) => item !== lang)
        : [...prev, lang]
    );
  };

  const handleNext = async () => {
    setStepError(null);

    if (step === 1) {
      const trimmed = username.trim();
      const err = validateUsername(trimmed);
      if (err) {
        setStepError(err);
        return;
      }
      if (usernameStatus === "taken") {
        setStepError("That username is already taken. Choose a different one.");
        return;
      }

      if (usernameStatus !== "available") {
        setCheckingStepOne(true);
        try {
          const supabase = createClient();
          const { data: available, error: rpcError } = await supabase.rpc(
            "check_username_available",
            { target_username: trimmed }
          );
          if (rpcError) {
            setStepError(
              `Could not verify username availability: ${rpcError.message}`
            );
            setCheckingStepOne(false);
            return;
          }
          if (available !== true) {
            setStepError(
              "That username is already taken. Choose a different one."
            );
            setCheckingStepOne(false);
            return;
          }
        } catch {
          setStepError("Unable to verify username right now. Please try again.");
          setCheckingStepOne(false);
          return;
        }
        setCheckingStepOne(false);
      }

      setStep(2);
      return;
    }

    if (step === 2) {
      const chosen = resolveCharacterAvatar(avatar);
      if (!chosen || chosen.costCoins > userCoins) {
        setStepError("Select an unlocked starter avatar to continue.");
        return;
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      if (selectedLanguages.length === 0) {
        setStepError("Select at least one programming language to continue.");
        return;
      }
      setStep(4);
      return;
    }

    if (step === 4) {
      setSaving(true);
      try {
        const result = await completeOnboardingAction({
          username: username.trim(),
          avatar,
          preferredLanguages: selectedLanguages,
          experienceLevel: experience,
        });

        if (!result.ok) {
          if (result.step) {
            setStep(result.step);
          }
          setStepError(result.error);
          setSaving(false);
          return;
        }

        setSaving(false);
        setRedirectSeconds(3);
        setStep(5);
      } catch {
        setStepError("Network error while saving your hero profile.");
        setSaving(false);
      }
    }
  };

  const chosenAvatar = resolveCharacterAvatar(avatar);

  const isBusy = saving || checkingStepOne;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#050816] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_65%_50%_at_18%_12%,rgba(139,92,246,0.22),transparent_60%),radial-gradient(ellipse_55%_45%_at_85%_88%,rgba(34,211,238,0.16),transparent_60%)]"
      />
      <div className="bg-cyber-grid pointer-events-none fixed inset-0 opacity-35" />

      <header className="relative z-10 border-b border-white/10 bg-[#050816]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo size="sm" />
          <span className="rounded-full border border-purple-400/30 bg-purple-500/12 px-3 py-1 font-mono text-xs font-semibold text-purple-200">
            Step {step} of 5 • Hero Setup
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
        {/* Progress bar & step pills */}
        <div className="mb-7">
          <div className="grid grid-cols-5 gap-2">
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1;
              const active = stepNum === step;
              const completed = stepNum < step;
              return (
                <div key={label} className="space-y-2">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      completed
                        ? "bg-cyan-400"
                        : active
                          ? "bg-gradient-to-r from-purple-500 to-cyan-400"
                          : "bg-white/10"
                    }`}
                  />
                  <p
                    className={`hidden text-center font-mono text-[11px] uppercase tracking-wider sm:block ${
                      active
                        ? "font-bold text-cyan-300"
                        : completed
                          ? "text-slate-300"
                          : "text-slate-500"
                    }`}
                  >
                    {label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Card */}
        <div className="card-surface overflow-hidden rounded-3xl border border-white/12 p-6 sm:p-9">
          {stepError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-xs font-medium text-rose-200"
            >
              {stepError}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Step 01 • Identity
                  </span>
                  <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
                    Choose Your Username
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-300">
                    This callsign identifies you across worlds, boss raids, and
                    leaderboards.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="onboarding-username"
                      className="text-xs font-semibold uppercase tracking-wider text-slate-300"
                    >
                      Hero Callsign
                    </label>
                    {usernameStatus === "checking" && (
                      <span className="font-mono text-xs text-slate-400">
                        Checking availability...
                      </span>
                    )}
                    {usernameStatus === "available" && (
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-cyan-300">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Available
                      </span>
                    )}
                    {usernameStatus === "taken" && (
                      <span className="font-mono text-xs text-rose-300">
                        Already claimed
                      </span>
                    )}
                  </div>
                  <input
                    id="onboarding-username"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setStepError(null);
                      setUsername(e.target.value);
                    }}
                    placeholder="cyber_coder_01"
                    disabled={isBusy}
                    className="mt-2 w-full rounded-xl border border-white/15 bg-[#060b1d]/90 px-4 py-3.5 font-mono text-base text-white placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
                  />
                  <p className="mt-2 text-xs text-slate-400">
                    3–24 characters using letters, numbers, or underscores.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                      Step 02 • Character Select
                    </span>
                    <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
                      Select Your Avatar
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-300">
                      Equip a free starter character now. Premium champions can
                      be unlocked later with Coins.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/12 px-3 py-1 font-mono text-xs text-purple-200">
                    <Coins className="h-3.5 w-3.5 text-cyan-300" />
                    {userCoins} Coins
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  {GAMING_AVATARS.map((item) => {
                    const locked = item.costCoins > userCoins;
                    const selected = avatar === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={locked}
                        onClick={() => {
                          setStepError(null);
                          setAvatar(item.id);
                        }}
                        className={`relative flex flex-col items-center rounded-2xl border p-3.5 text-center transition-all ${
                          locked
                            ? "border-white/8 bg-[#060a19]/60 opacity-65 cursor-not-allowed"
                            : selected
                              ? "border-cyan-400 bg-cyan-400/12 shadow-[0_0_26px_-8px_rgba(34,211,238,0.55)] cursor-pointer"
                              : "border-white/10 bg-[#080d23]/80 hover:border-purple-400/50 cursor-pointer"
                        }`}
                      >
                        <GamingAvatar avatarId={item.id} size="md" />
                        <p className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-white">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-400">{item.role}</p>

                        <span
                          className={`mt-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${RARITY_CONFIG[item.rarity].badgeCls}`}
                        >
                          {item.rarity}
                        </span>

                        <span
                          className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            locked
                              ? "border border-purple-400/30 bg-purple-500/15 text-purple-200"
                              : "border border-cyan-400/30 bg-cyan-400/12 text-cyan-200"
                          }`}
                        >
                          {locked ? (
                            <>
                              <Lock className="h-2.5 w-2.5" />
                              {item.costCoins} Coins
                            </>
                          ) : (
                            "Free Starter"
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Step 03 • Coding Worlds
                  </span>
                  <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
                    Select Programming Languages
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Pick one or more languages to customize your starting quest
                    recommendations.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {ONBOARDING_LANGUAGES.map((lang) => {
                    const selected = selectedLanguages.includes(lang.id);
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => toggleLanguage(lang.id)}
                        className={`flex items-start justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                          selected
                            ? "border-cyan-400 bg-cyan-400/12 shadow-[0_0_24px_-8px_rgba(34,211,238,0.5)]"
                            : "border-white/10 bg-[#080d23]/80 hover:border-purple-400/45"
                        }`}
                      >
                        <div>
                          <p className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                            {lang.id}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-purple-300">
                            {lang.realm}
                          </p>
                          <p className="mt-1.5 text-xs text-slate-400">
                            {lang.summary}
                          </p>
                        </div>

                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            selected
                              ? "border-cyan-300 bg-cyan-400 text-[#050816]"
                              : "border-white/20 bg-transparent"
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Step 04 • Skill Calibration
                  </span>
                  <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
                    Select Your Experience Level
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-300">
                    We use this to tune mission difficulty and boss challenge
                    pacing.
                  </p>
                </div>

                <div className="space-y-3">
                  {EXPERIENCE_LEVELS.map((tier) => {
                    const selected = experience === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        disabled={isBusy}
                        onClick={() => setExperience(tier.id)}
                        className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer disabled:opacity-60 ${
                          selected
                            ? "border-cyan-400 bg-gradient-to-r from-purple-500/15 to-cyan-400/15 shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]"
                            : "border-white/10 bg-[#080d23]/80 hover:border-purple-400/45"
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                              {tier.id}
                            </span>
                            <span className="rounded-md border border-purple-400/25 bg-purple-500/12 px-2 py-0.5 font-mono text-[11px] text-purple-200">
                              {tier.rankTitle}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-300">
                            {tier.description}
                          </p>
                        </div>

                        <span
                          className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                            selected
                              ? "border-cyan-300 bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
                              : "border-white/25"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="step-5"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="space-y-6 py-2 text-center"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/12 px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-widest text-cyan-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Profile Activated • Level 1
                </div>

                <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Welcome to CODEVERSE! Your coding adventure begins now.
                </h1>

                <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-white/12 bg-[#070b1e]/90 p-6">
                  <GamingAvatar avatarId={chosenAvatar.id} size="lg" />
                  <p className="mt-4 font-mono text-lg font-bold text-cyan-300">
                    @{username.trim()}
                  </p>
                  <p className="text-xs text-slate-400">
                    {chosenAvatar.name} • {experience}
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                    {selectedLanguages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-md border border-purple-400/30 bg-purple-500/12 px-2.5 py-0.5 font-mono text-[11px] text-purple-200"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/dashboard");
                      router.refresh();
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-8 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 cursor-pointer"
                  >
                    <span>Enter Your Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <p className="font-mono text-xs text-slate-400">
                    Redirecting automatically in {redirectSeconds}s...
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer navigation controls for steps 1–4 */}
          {step < 5 && (
            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => {
                  setStepError(null);
                  setStep((prev) => Math.max(1, prev - 1));
                }}
                disabled={step === 1 || isBusy}
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-cyan-400/45 hover:text-white disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={isBusy}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.5)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {checkingStepOne
                    ? "Checking Username..."
                    : step === 4
                      ? saving
                        ? "Forging Profile..."
                        : "Complete Setup"
                      : "Continue"}
                </span>
                {!isBusy && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
