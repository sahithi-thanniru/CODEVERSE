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
      <div className="space-y-5 rounded-2xl border border-cyan-400/30 bg-[#070c21]/90 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-400/12 text-cyan-300">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
            Recovery Link Dispatched
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            If a CODEVERSE account exists for{" "}
            <span className="font-semibold text-cyan-200">{sentTo}</span>, a
            password reset link has been sent. Check your inbox and spam folder.
          </p>
        </div>

        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-xl border border-purple-400/35 bg-purple-500/15 px-4 py-2.5 text-sm font-semibold text-purple-100 transition-colors hover:bg-purple-500/25"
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
          className="rounded-xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-xs font-medium text-rose-200"
        >
          {formError}
        </div>
      )}

      <div>
        <label
          htmlFor="recovery-email"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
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
          className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#060b1d]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
        />
        {emailError && (
          <p className="mt-1.5 text-xs font-medium text-rose-300">
            {emailError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-5 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? "Sending Reset Link..." : "Send Reset Link"}</span>
      </button>

      <p className="pt-2 text-center text-sm text-slate-400">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
        >
          Back to Login
        </Link>
      </p>
    </form>
  );
}
