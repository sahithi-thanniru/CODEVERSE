"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { trackEvent } from "@/lib/analytics";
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
        trackEvent("login", {
          feature_name: "email_password",
          success: true,
        });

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
          className="space-y-2 border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          <p>{formError}</p>
          {needsEmailConfirm && (
            <button
              type="button"
              onClick={handleResendConfirmation}
              className="cursor-pointer font-semibold text-[var(--cv-rose)] underline underline-offset-2"
            >
              Resend confirmation email
            </button>
          )}
        </div>
      )}

      {resendInfo && (
        <div className="border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] px-4 py-3 text-xs text-[var(--cv-text)]">
          {resendInfo}
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="block text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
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
          className="mt-1.5 w-full rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-4 py-3 text-sm text-[var(--cv-text)] placeholder:text-[var(--cv-muted)]/60 transition-colors focus:border-[var(--cv-rose)] focus:outline-none disabled:opacity-60"
        />
        {fieldErrors.email && (
          <p className="mt-1.5 text-xs font-medium text-rose-700">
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
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--cv-muted)]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={submitting}
            className="h-4 w-4 border-[var(--cv-border-strong)] accent-[var(--cv-rose)]"
          />
          <span>Remember me</span>
        </label>

        <Link
          href="/forgot-password"
          className="text-xs font-semibold text-[var(--cv-rose)] transition-colors hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-5 py-3 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)] disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? "Signing In..." : "Login"}</span>
      </button>

      <GoogleAuthButton mode="login" />

      <p className="pt-2 text-center text-sm text-[var(--cv-muted)]">
        New to CODEVERSE?{" "}
        <Link
          href="/register"
          className="font-semibold text-[var(--cv-rose)] transition-colors hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
