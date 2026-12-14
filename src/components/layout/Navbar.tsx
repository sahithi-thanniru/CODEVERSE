"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Coins,
  Compass,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Swords,
  Trophy,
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
import { HeaderWalletBadge } from "@/components/worlds/HeaderWalletBadge";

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

const EDITORIAL_NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Explore Worlds", href: "/worlds", icon: Compass },
  { label: "AI Tutor", href: "/ai-tutor", icon: Bot },
  { label: "Coding Battle", href: "/battle", icon: Swords },
  { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
];

export function Navbar({ isAuthenticated = false, profile = null }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--cv-border)] bg-[var(--cv-surface)]">
      <SettingsClientSync isAuthenticated={isAuthenticated} />
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-4 xl:gap-6 xl:px-8">
        {/* Left: Logo */}
        <div className="flex shrink-0 items-center">
          <BrandLogo href="/" size="sm" />
        </div>

        {/* Center: Classic horizontal navigation bar */}
        <nav
          aria-label="Primary"
          className="hidden min-w-0 items-center justify-center gap-0.5 lg:flex xl:gap-1.5 2xl:gap-2"
        >
          {EDITORIAL_NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative inline-flex h-16 shrink-0 items-center whitespace-nowrap px-2 text-[12px] font-medium tracking-[0.03em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cv-rose)] xl:px-2.5 xl:text-[13px] 2xl:px-3.5 ${
                  active
                    ? "text-[var(--cv-rose)]"
                    : "text-[var(--cv-muted)] hover:text-[var(--cv-text)]"
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0 h-0.5 bg-[var(--cv-rose)] xl:inset-x-2.5 2xl:inset-x-3.5"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Grouped User Profile, Settings & Sign Out (or Auth Links) */}
        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
          {isAuthenticated ? (
            <>
              {profile && (
                <HeaderWalletBadge
                  username={profile.username}
                  avatar={profile.avatar || "neon-knight"}
                  initialXp={profile.xp}
                  initialCoins={profile.coins}
                  initialCompletedLevels={profile.completed_levels ?? 0}
                />
              )}

              <Link
                href="/settings"
                aria-label="Settings"
                title="Settings"
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xs border transition-colors ${
                  pathname.startsWith("/settings")
                    ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                    : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)] hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
                }`}
              >
                <Settings className="h-4 w-4" />
              </Link>

              <form action={signOutAction} className="hidden sm:block">
                <button
                  type="submit"
                  aria-label="Sign Out"
                  title="Sign Out"
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-2.5 text-xs font-medium text-[var(--cv-muted)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)] xl:px-3"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden xl:inline">Sign Out</span>
                </button>
              </form>
            </>
          ) : (
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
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
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-[var(--cv-border)] bg-[var(--cv-surface)] lg:hidden"
          >
            <nav
              aria-label="Mobile"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {isAuthenticated && profile && (
                <Link
                  href="/dashboard"
                  onClick={closeMenu}
                  className="mb-2 flex items-center justify-between gap-3 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-3 sm:hidden"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <GamingAvatar
                      avatarId={profile.avatar || "neon-knight"}
                      completedLevels={profile.completed_levels ?? 0}
                      size="sm"
                      className="h-8 w-8 shrink-0"
                    />
                    <span className="truncate text-xs font-medium text-[var(--cv-text)]">
                      @{profile.username || "learner"}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[var(--cv-rose)]">
                      <Sparkles className="h-3 w-3" />
                      {profile.xp} XP
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--cv-sage)]">
                      <Coins className="h-3 w-3" />
                      {profile.coins}
                    </span>
                  </div>
                </Link>
              )}

              {EDITORIAL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={closeMenu}
                    className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "border-l-2 border-[var(--cv-rose)] bg-[var(--cv-ivory)] text-[var(--cv-rose)]"
                        : "text-[var(--cv-text)] hover:bg-[var(--cv-ivory)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-[var(--cv-sage)]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {isAuthenticated && (
                <Link
                  href="/settings"
                  onClick={closeMenu}
                  className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    pathname.startsWith("/settings")
                      ? "border-l-2 border-[var(--cv-rose)] bg-[var(--cv-ivory)] text-[var(--cv-rose)]"
                      : "text-[var(--cv-text)] hover:bg-[var(--cv-ivory)]"
                  }`}
                >
                  <Settings className="h-4 w-4 text-[var(--cv-sage)]" />
                  <span>Settings &amp; Profile</span>
                </Link>
              )}

              {isAuthenticated ? (
                <div className="mt-3 border-t border-[var(--cv-border)] pt-3 sm:hidden">
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      onClick={closeMenu}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-4 py-2.5 text-xs font-medium text-[var(--cv-rose)]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </form>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[var(--cv-border)] pt-4 sm:hidden">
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
