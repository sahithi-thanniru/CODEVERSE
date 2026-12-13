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
        <div className="flex-1 border-t border-white/10" />
        <span className="px-3 font-mono text-[11px] uppercase tracking-wider text-slate-400">
          Or continue with
        </span>
        <div className="flex-1 border-t border-white/10" />
      </div>

      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-[#0a1026] px-4 py-3 text-sm font-semibold text-slate-100 transition-all hover:border-cyan-400/50 hover:bg-[#11193a] disabled:opacity-60 cursor-pointer"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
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
        <p className="text-center text-xs font-medium text-rose-300">{error}</p>
      )}
    </div>
  );
}
