"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Swords,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOutAction } from "@/app/actions/auth";
import { SettingsClientSync } from "@/components/settings/SettingsClientSync";
import { ActionButton } from "@/components/ui/ActionButton";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import { NAV_LINKS } from "@/data/landing";

interface NavbarProfileSummary {
  username: string | null;
  avatar: string | null;
  xp: number;
  coins: number;
  onboarding_completed?: boolean;
  completed_levels?: number;
}

interface NavbarProps {
  isAuthenticated?: boolean;
  profile?: NavbarProfileSummary | null;
}

export function Navbar({ isAuthenticated = false, profile = null }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const closeMenu = () => setMobileOpen(false);

  const links: { label: string; href: string; icon?: typeof Swords }[] =
    isAuthenticated
      ? [
          { label: "Home", href: "/" },
          { label: "Coding Worlds", href: "/worlds" },
          { label: "AI Tutor", href: "/ai-tutor", icon: Bot },
          { label: "Coding Battle", href: "/battle", icon: Swords },
          { label: "Dashboard", href: "/dashboard" },
          { label: "Leaderboard", href: "/leaderboard" },
          { label: "Settings", href: "/settings", icon: Settings },
        ]
      : NAV_LINKS;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050816]/80 backdrop-blur-xl">
      <SettingsClientSync isAuthenticated={isAuthenticated} />
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo href="/" />

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {links.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                  active
                    ? "bg-cyan-400/12 text-cyan-300"
                    : "text-slate-300 hover:bg-white/[0.05] hover:text-cyan-300"
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop action buttons */}
        {isAuthenticated ? (
          <div className="hidden items-center gap-2.5 lg:flex">
            {profile && (
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b1128]/90 px-3 py-1.5">
                <GamingAvatar
                  avatarId={profile.avatar || "neon-knight"}
                  completedLevels={profile.completed_levels ?? 0}
                  size="sm"
                  className="h-6 w-6"
                />
                <span className="font-mono text-xs font-semibold text-cyan-200">
                  @{profile.username || "hero"}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-300">
                  <Sparkles className="h-3 w-3 text-cyan-300" />
                  {profile.xp} XP
                </span>
              </div>
            )}

            <ActionButton
              href={profile?.onboarding_completed === false ? "/onboarding" : "/dashboard"}
              variant="primary"
              size="sm"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </ActionButton>

            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b1128] px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-400/50 hover:text-rose-200 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </form>
          </div>
        ) : (
          <div className="hidden items-center gap-3 lg:flex">
            <ActionButton href="/login" variant="ghost" size="sm">
              Login
            </ActionButton>
            <ActionButton href="/get-started" variant="primary" size="sm">
              Get Started
            </ActionButton>
          </div>
        )}

        {/* Mobile & Tablet menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0d142d] text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-300 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-white/10 bg-[#070c20]/95 backdrop-blur-xl lg:hidden"
          >
            <nav
              aria-label="Mobile"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {links.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={closeMenu}
                    className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-base font-medium text-slate-200 transition-colors hover:bg-white/[0.06] hover:text-cyan-300"
                  >
                    {Icon && <Icon className="h-4 w-4 text-cyan-300" />}
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {isAuthenticated ? (
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                  <ActionButton
                    href={profile?.onboarding_completed === false ? "/onboarding" : "/dashboard"}
                    variant="primary"
                    size="md"
                    onClick={closeMenu}
                  >
                    Dashboard
                  </ActionButton>
                  <form action={signOutAction} className="w-full">
                    <button
                      type="submit"
                      onClick={closeMenu}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </form>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                  <ActionButton
                    href="/login"
                    variant="secondary"
                    size="md"
                    onClick={closeMenu}
                  >
                    Login
                  </ActionButton>
                  <ActionButton
                    href="/get-started"
                    variant="primary"
                    size="md"
                    onClick={closeMenu}
                  >
                    Get Started
                  </ActionButton>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
