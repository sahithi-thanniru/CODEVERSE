import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import { GoogleAnalyticsPageTracker } from "@/components/analytics/GoogleAnalyticsPageTracker";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { resolveGaMeasurementId } from "@/lib/ga-config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-editorial-serif",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CODEVERSE — Editorial Coding Curriculum & Quests",
  description:
    "Master programming through structured worlds, interactive missions, AI tutoring, and milestone challenges in a classic learning environment.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const gaId = resolveGaMeasurementId(process.env.NEXT_PUBLIC_GA_ID);

  return (
    <html
      lang="en"
      data-theme="light"
      className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--cv-bg)] text-[var(--cv-text)] selection:bg-[#A77B83]/20 selection:text-[#292929]">
        {gaId ? (
          <Suspense fallback={null}>
            <GoogleAnalyticsPageTracker />
          </Suspense>
        ) : null}
        <MotionProvider>{children}</MotionProvider>
      </body>
      {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
    </html>
  );
}
