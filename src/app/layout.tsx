import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { MotionProvider } from "@/components/ui/MotionProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CODEVERSE — Gamified Coding Adventures & Quests",
  description:
    "Learn programming through adventures, challenges, boss battles, and rewards. Start as a beginner and level up into a coding champion.",
};

const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const rawGaId = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
  const gaId = GA_MEASUREMENT_ID_PATTERN.test(rawGaId) ? rawGaId : null;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#050816] text-slate-100 selection:bg-cyan-400/30 selection:text-cyan-100">
        <MotionProvider>{children}</MotionProvider>
      </body>
      {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
    </html>
  );
}
