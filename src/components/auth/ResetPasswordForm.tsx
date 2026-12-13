"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { createClient } from "@/lib/supabase/client";
import { validatePassword } from "@/lib/validation/auth";

export function ResetPasswordForm() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const passwordError = validatePassword(password);
    const confirmError =
      confirmPassword !== password ? "Passwords do not match." : null;
    setFieldErrors({ password: passwordError, confirmPassword: confirmError });
    if (passwordError || confirmError) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setFormError(error.message);
        setSubmitting(false);
        return;
      }

      setSuccess(true);
      setSubmitting(false);
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1500);
    } catch {
      setFormError("Unable to update password. Request a new recovery link.");
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="space-y-4 rounded-2xl border border-cyan-400/30 bg-[#070c21]/90 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-400/12 text-cyan-300">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
          Password Updated
        </h2>
        <p className="text-sm text-slate-300">
          Your credentials have been secured. Redirecting to your command deck...
        </p>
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

      <PasswordInput
        id="new-password"
        name="password"
        label="New Password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        placeholder="Min 8 chars, letters & numbers"
        error={fieldErrors.password}
        disabled={submitting}
      />

      <PasswordInput
        id="confirm-new-password"
        name="confirmPassword"
        label="Confirm New Password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        autoComplete="new-password"
        placeholder="Repeat new password"
        error={fieldErrors.confirmPassword}
        disabled={submitting}
      />

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/35 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 px-5 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? "Updating Password..." : "Update Password"}</span>
      </button>

      <p className="pt-2 text-center text-sm text-slate-400">
        Need another link?{" "}
        <Link
          href="/forgot-password"
          className="font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
        >
          Request reset
        </Link>
      </p>
    </form>
  );
}
