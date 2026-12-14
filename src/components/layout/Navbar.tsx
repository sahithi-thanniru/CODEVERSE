"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Compass,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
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
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo href="/" size="sm" />

        {/* Classic horizontal navigation bar */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {EDITORIAL_NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative px-3.5 py-2 text-[13px] font-medium tracking-[0.04em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cv-rose)] ${
                  active
                    ? "text-[var(--cv-rose)]"
                    : "text-[var(--cv-muted)] hover:text-[var(--cv-text)]"
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 -bottom-[17px] h-0.5 bg-[var(--cv-rose)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right-side profile and account actions */}
        {isAuthenticated ? (
          <div className="hidden items-center gap-2.5 lg:flex">
            {profile && (
              <Link
                href="/settings"
                title="Profile & Settings"
                className="flex items-center gap-2.5 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] py-1 pl-1.5 pr-3 transition-colors hover:border-[var(--cv-rose)]"
              >
                <GamingAvatar
                  avatarId={profile.avatar || "neon-knight"}
                  completedLevels={profile.completed_levels ?? 0}
                  size="sm"
                  className="h-7 w-7"
                />
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-[var(--cv-text)]">
                    @{profile.username || "learner"}
                  </span>
                  <span className="text-[var(--cv-border-strong)]">|</span>
                  <span className="font-mono text-[11px] font-medium text-[var(--cv-sage)]">
                    {profile.xp} XP
                  </span>
                </div>
              </Link>
            )}

            <Link
              href="/settings"
              aria-label="Settings"
              title="Settings"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
            >
              <Settings className="h-4 w-4" />
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2 text-xs font-medium text-[var(--cv-muted)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </form>
          </div>
        ) : (
          <div className="hidden items-center gap-2.5 lg:flex">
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] lg:hidden"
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
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-[var(--cv-border)] bg-[var(--cv-surface)] lg:hidden"
          >
            <nav
              aria-label="Mobile"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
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
                  className="inline-flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium text-[var(--cv-text)] hover:bg-[var(--cv-ivory)]"
                >
                  <Settings className="h-4 w-4 text-[var(--cv-sage)]" />
                  <span>Settings &amp; Profile</span>
                </Link>
              )}

              {isAuthenticated ? (
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--cv-border)] pt-4">
                  {profile && (
                    <Link
                      href="/settings"
                      onClick={closeMenu}
                      className="flex items-center gap-2"
                    >
                      <GamingAvatar
                        avatarId={profile.avatar || "neon-knight"}
                        completedLevels={profile.completed_levels ?? 0}
                        size="sm"
                        className="h-7 w-7"
                      />
                      <span className="text-xs font-medium text-[var(--cv-text)]">
                        @{profile.username || "learner"} • {profile.xp} XP
                      </span>
                    </Link>
                  )}
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      onClick={closeMenu}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-3.5 py-2 text-xs font-medium text-[var(--cv-rose)]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </form>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[var(--cv-border)] pt-4">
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
