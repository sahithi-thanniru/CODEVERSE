"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isGoogleAuthConfigured } from "@/lib/validation/auth";

interface GoogleAuthButtonProps {
  mode: "signup" | "login";
}

export function GoogleAuthButton({ mode }: GoogleAuthButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isGoogleAuthConfigured()) {
    return null;
  }

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        setLoading(false);
      }
    } catch {
      setError("Could not start Google authentication. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="relative my-4 flex items-center">
        <div className="flex-1 border-t border-[var(--cv-border)]" />
        <span className="px-3 font-mono text-[11px] uppercase tracking-wider text-[var(--cv-muted)]">
          Or continue with
        </span>
        <div className="flex-1 border-t border-[var(--cv-border)]" />
      </div>

      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={loading}
        className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xs border border-[var(--cv-border-strong)] bg-[var(--cv-ivory)] px-4 py-3 text-sm font-medium text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[var(--cv-rose)]" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
        )}
        <span>
          {mode === "signup" ? "Sign up with Google" : "Continue with Google"}
        </span>
      </button>

      {error && (
        <p className="text-center text-xs font-medium text-rose-700">{error}</p>
      )}
    </div>
  );
}
