import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password — CODEVERSE",
  description:
    "Recover access to your CODEVERSE account via email verification.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      badge="Account Recovery"
      title="Reset Your Password"
      subtitle="Enter the email linked to your CODEVERSE hero and we will send a recovery link."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
