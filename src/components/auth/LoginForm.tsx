"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { createClient } from "@/lib/supabase/client";
import { sanitizeRedirectPath, validateEmail } from "@/lib/validation/auth";

const REMEMBERED_EMAIL_KEY = "codeverse_remembered_email";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlError = searchParams.get("error");
  const nextPath = sanitizeRedirectPath(searchParams.get("next"), "/dashboard");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(urlError);
  const [submitting, setSubmitting] = useState(false);
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(false);
  const [resendInfo, setResendInfo] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
        if (saved) {
          setEmail((prev) => prev || saved);
          setRememberMe(true);
        }
      } catch {
        // Ignore storage access errors
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setResendInfo(null);
    setNeedsEmailConfirm(false);

    const emailError = validateEmail(email);
    const passwordError = password ? null : "Password is required.";
    setFieldErrors({ email: emailError, password: passwordError });
    if (emailError || passwordError) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const normalizedEmail = email.trim().toLowerCase();

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setNeedsEmailConfirm(true);
        }
        setFormError(error.message);
        setSubmitting(false);
        return;
      }

      try {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
        } else {
          window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors
      }

      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("id", data.user.id)
          .maybeSingle();

        const destination = profile?.onboarding_completed
          ? nextPath
          : "/onboarding";
        router.push(destination);
        router.refresh();
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch {
      setFormError("Unable to sign in right now. Please try again.");
      setSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: trimmed,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });
      setResendInfo(
        error
          ? error.message
          : "Verification email sent. Check your inbox to confirm your account."
      );
    } catch {
      setResendInfo("Could not resend verification email right now.");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-xs font-medium text-rose-200"
        >
          <p>{formError}</p>
          {needsEmailConfirm && (
            <button
              type="button"
              onClick={handleResendConfirmation}
              className="font-semibold text-cyan-300 underline underline-offset-2 hover:text-cyan-200 cursor-pointer"
            >
              Resend confirmation email
            </button>
          )}
        </div>
      )}

      {resendInfo && (
        <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-3 text-xs text-cyan-200">
          {resendInfo}
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          Email Address
        </label>
        <input
          id="login-email"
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
        id="login-password"
        name="password"
        label="Password"
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
        error={fieldErrors.password}
        disabled={submitting}
      />

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={submitting}
            className="h-4 w-4 rounded border-white/25 bg-[#060b1d] accent-cyan-400"
          />
          <span>Remember me</span>
        </label>

        <Link
          href="/forgot-password"
          className="text-xs font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
        >
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-5 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? "Entering Arena..." : "Login"}</span>
      </button>

      <GoogleAuthButton mode="login" />

      <p className="pt-2 text-center text-sm text-slate-400">
        New to CODEVERSE?{" "}
        <Link
          href="/register"
          className="font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
