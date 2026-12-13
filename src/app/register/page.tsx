import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account — CODEVERSE",
  description:
    "Create your CODEVERSE account, claim your unique username, and launch your coding adventure.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      badge="New Adventurer"
      title="Create Your CODEVERSE Account"
      subtitle="Claim your unique callsign and unlock quests, XP, and coding worlds."
    >
      <RegisterForm />
    </AuthShell>
  );
}
