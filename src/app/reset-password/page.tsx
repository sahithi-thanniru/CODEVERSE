import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password — CODEVERSE",
  description: "Set a new password for your CODEVERSE account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      badge="Security Update"
      title="Choose a New Password"
      subtitle="Enter a strong new password to secure your CODEVERSE hero profile."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
