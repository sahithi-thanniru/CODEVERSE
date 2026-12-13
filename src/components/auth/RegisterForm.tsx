"use client";

import { CheckCircle2, Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { useUsernameAvailability } from "@/hooks/useUsernameAvailability";
import { createClient } from "@/lib/supabase/client";
import {
  classifyProfileError,
  formatProfileErrorMessage,
} from "@/lib/supabase/profile-errors";
import {
  validateEmail,
  validateFullName,
  validatePassword,
  validateUsername,
} from "@/lib/validation/auth";

export function RegisterForm() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const usernameStatus = useUsernameAvailability(username, !confirmationEmail);

  const validateAll = (): boolean => {
    const errors: Record<string, string | null> = {
      fullName: validateFullName(fullName),
      username: validateUsername(username),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword:
        confirmPassword !== password ? "Passwords do not match." : null,
      terms: acceptedTerms
        ? null
        : "You must accept the terms and conditions to continue.",
    };

    if (!errors.username && usernameStatus === "taken") {
      errors.username = "That username is already claimed by another hero.";
    }

    setFieldErrors(errors);
    return Object.values(errors).every((err) => err === null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (!validateAll()) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const trimmedName = fullName.trim();
      const trimmedUsername = username.trim();
      const trimmedEmail = email.trim().toLowerCase();

      // Double-check username availability before creating user
      const { data: available, error: rpcError } = await supabase.rpc(
        "check_username_available",
        { target_username: trimmedUsername }
      );
      if (!rpcError && available === false) {
        setFieldErrors((prev) => ({
          ...prev,
          username: "That username is already claimed. Choose another.",
        }));
        setSubmitting(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
            username: trimmedUsername,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });

      if (error) {
        setFormError(error.message);
        setSubmitting(false);
        return;
      }

      // Supabase returns an empty identities array when email already exists and confirmation is on
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setFormError(
          "An account with this email already exists. Try logging in instead."
        );
        setSubmitting(false);
        return;
      }

      if (data.session && data.user) {
        // Handle existing profile row created by auth trigger without duplicating
        const { data: existingProfile, error: lookupError } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", data.user.id)
          .maybeSingle();

        const lookupErrorStatus = classifyProfileError(lookupError);
        if (lookupErrorStatus) {
          setFormError(
            formatProfileErrorMessage(lookupErrorStatus, lookupError?.message)
          );
          setSubmitting(false);
          return;
        }

        const profileResult = existingProfile
          ? await supabase
              .from("profiles")
              .update({
                full_name: trimmedName,
                username: trimmedUsername,
              })
              .eq("id", data.user.id)
          : await supabase.from("profiles").insert({
              id: data.user.id,
              full_name: trimmedName,
              username: trimmedUsername,
            });

        if (profileResult.error) {
          if (profileResult.error.code === "23505") {
            setFieldErrors((prev) => ({
              ...prev,
              username: "That username is already claimed. Choose another.",
            }));
          } else {
            const saveErrorStatus = classifyProfileError(profileResult.error);
            setFormError(
              saveErrorStatus
                ? formatProfileErrorMessage(
                    saveErrorStatus,
                    profileResult.error.message
                  )
                : profileResult.error.message
            );
          }
          setSubmitting(false);
          return;
        }

        router.push("/onboarding");
        router.refresh();
        return;
      }

      // Email confirmation required before session is active
      setConfirmationEmail(trimmedEmail);
      setSubmitting(false);
    } catch {
      setFormError("Unable to create account right now. Please try again.");
      setSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!confirmationEmail) return;
    setResending(true);
    setResendMessage(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: confirmationEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });
      setResendMessage(
        error
          ? error.message
          : "Confirmation email resent. Check your inbox and spam folder."
      );
    } catch {
      setResendMessage("Could not resend email. Please try again shortly.");
    } finally {
      setResending(false);
    }
  };

  if (confirmationEmail) {
    return (
      <div className="space-y-5 rounded-2xl border border-cyan-400/30 bg-[#070c21]/90 p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-400/12 text-cyan-300">
          <MailCheck className="h-7 w-7" />
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
            Confirm Your Email to Enter
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            We sent a verification link to{" "}
            <span className="font-semibold text-cyan-200">
              {confirmationEmail}
            </span>
            . Open the link to verify your account and launch into onboarding.
          </p>
        </div>

        {resendMessage && (
          <p className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-cyan-200">
            {resendMessage}
          </p>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleResendConfirmation}
            disabled={resending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-purple-400/35 bg-purple-500/15 px-4 py-2.5 text-sm font-semibold text-purple-100 transition-colors hover:bg-purple-500/25 disabled:opacity-60 cursor-pointer"
          >
            {resending && <Loader2 className="h-4 w-4 animate-spin" />}
            Resend Confirmation Email
          </button>

          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-cyan-400/45 hover:text-white"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-xs font-medium text-rose-200"
        >
          {formError}
        </div>
      )}

      <div>
        <label
          htmlFor="fullName"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          Full Name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Alex Mercer"
          disabled={submitting}
          className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
        />
        {fieldErrors.fullName && (
          <p className="mt-1.5 text-xs font-medium text-rose-300">
            {fieldErrors.fullName}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="username"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Unique Username
          </label>
          {usernameStatus === "checking" && (
            <span className="font-mono text-[11px] text-slate-400">
              Checking...
            </span>
          )}
          {usernameStatus === "available" && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-300">
              <CheckCircle2 className="h-3 w-3" /> Available
            </span>
          )}
          {usernameStatus === "taken" && (
            <span className="font-mono text-[11px] text-rose-300">
              Already taken
            </span>
          )}
        </div>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="cyber_coder_01"
          disabled={submitting}
          className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d]/90 px-4 py-3 font-mono text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
        />
        {fieldErrors.username && (
          <p className="mt-1.5 text-xs font-medium text-rose-300">
            {fieldErrors.username}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="player@codeverse.dev"
          disabled={submitting}
          className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
        />
        {fieldErrors.email && (
          <p className="mt-1.5 text-xs font-medium text-rose-300">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <PasswordInput
        id="password"
        name="password"
        label="Password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        placeholder="Min 8 chars, letters & numbers"
        error={fieldErrors.password}
        disabled={submitting}
      />

      <PasswordInput
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm Password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        autoComplete="new-password"
        placeholder="Repeat your password"
        error={fieldErrors.confirmPassword}
        disabled={submitting}
      />

      <div>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            disabled={submitting}
            className="mt-0.5 h-4 w-4 rounded border-white/25 bg-[#060b1d] text-cyan-400 accent-cyan-400"
          />
          <span>
            I agree to the{" "}
            <span className="font-semibold text-cyan-300">
              CODEVERSE Terms &amp; Conditions
            </span>{" "}
            and fair-play coding guidelines.
          </span>
        </label>
        {fieldErrors.terms && (
          <p className="mt-1.5 text-xs font-medium text-rose-300">
            {fieldErrors.terms}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-5 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? "Creating Hero..." : "Create Account"}</span>
      </button>

      <GoogleAuthButton mode="signup" />

      <p className="pt-2 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
        >
          Login here
        </Link>
      </p>
    </form>
  );
}
