import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { GamificationSection } from "@/components/sections/GamificationSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { WorldsSection } from "@/components/sections/WorldsSection";
import { getOptionalNavbarUser } from "@/lib/supabase/auth-helpers";

async function AuthAwareHomeShell() {
  const auth = await getOptionalNavbarUser();

  return (
    <>
      <Navbar isAuthenticated={auth.isAuthenticated} profile={auth.profile} />
      <main className="flex-1">
        <HeroSection isAuthenticated={auth.isAuthenticated} />
        <WorldsSection />
        <HowItWorksSection />
        <GamificationSection />
        <FinalCtaSection isAuthenticated={auth.isAuthenticated} />
      </main>
    </>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--cv-bg)] text-[var(--cv-text)]">
      <Suspense
        fallback={
          <>
            <Navbar />
            <main className="flex-1">
              <HeroSection />
              <WorldsSection />
              <HowItWorksSection />
              <GamificationSection />
              <FinalCtaSection />
            </main>
          </>
        }
      >
        <AuthAwareHomeShell />
      </Suspense>
      <Footer />
    </div>
  );
}
