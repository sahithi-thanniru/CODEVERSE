import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login — CODEVERSE",
  description:
    "Sign in to your CODEVERSE account to continue your coding quests and track XP.",
};

export default function LoginPage() {
  return (
    <AuthShell
      badge="Player Access"
      title="Welcome Back, Hero"
      subtitle="Sign in to resume your coding missions, keep your streak alive, and level up."
    >
      <Suspense
        fallback={
          <div className="py-8 text-center font-mono text-xs text-[var(--cv-muted)]">
            Loading login console...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
