"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/validation/auth";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const validation = validateEmail(email);
    setEmailError(validation);
    if (validation) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const normalized = email.trim().toLowerCase();
      const { error } = await supabase.auth.resetPasswordForEmail(normalized, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });

      if (error) {
        setFormError(error.message);
        setSubmitting(false);
        return;
      }

      setSentTo(normalized);
      setSubmitting(false);
    } catch {
      setFormError("Unable to send recovery email right now. Please try again.");
      setSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <div className="space-y-5 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-serif text-lg font-normal text-[var(--cv-text)]">
            Recovery Link Dispatched
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--cv-muted)]">
            If a CODEVERSE account exists for{" "}
            <span className="font-semibold text-[var(--cv-sage)]">{sentTo}</span>, a
            password reset link has been sent. Check your inbox and spam folder.
          </p>
        </div>

        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
        >
          Return to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          {formError}
        </div>
      )}

      <div>
        <label
          htmlFor="recovery-email"
          className="block text-xs font-semibold uppercase tracking-wider text-[var(--cv-text)]"
        >
          Account Email Address
        </label>
        <input
          id="recovery-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="player@codeverse.dev"
          disabled={submitting}
          className="mt-1.5 w-full rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] px-4 py-3 text-sm text-[var(--cv-text)] placeholder:text-[var(--cv-muted)]/60 transition-colors focus:border-[var(--cv-rose)] focus:outline-none disabled:opacity-60"
        />
        {emailError && (
          <p className="mt-1.5 text-xs font-medium text-rose-700">
            {emailError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-5 py-3 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)] disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? "Sending Reset Link..." : "Send Reset Link"}</span>
      </button>

      <p className="pt-2 text-center text-sm text-[var(--cv-muted)]">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--cv-rose)] transition-colors hover:underline"
        >
          Back to Login
        </Link>
      </p>
    </form>
  );
}
