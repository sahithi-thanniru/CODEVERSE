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
      <div className="space-y-4 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--cv-rose-border)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="font-serif text-lg font-normal text-[var(--cv-text)]">
          Password Updated
        </h2>
        <p className="text-sm text-[var(--cv-muted)]">
          Your credentials have been secured. Redirecting to your dashboard...
        </p>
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
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-5 py-3 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)] disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? "Updating Password..." : "Update Password"}</span>
      </button>

      <p className="pt-2 text-center text-sm text-[var(--cv-muted)]">
        Need another link?{" "}
        <Link
          href="/forgot-password"
          className="font-semibold text-[var(--cv-rose)] transition-colors hover:underline"
        >
          Request reset
        </Link>
      </p>
    </form>
  );
}
