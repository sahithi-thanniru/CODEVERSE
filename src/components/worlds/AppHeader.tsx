"use client";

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
import { useState } from "react";
import { signOutAction } from "@/app/actions/auth";
import { SettingsClientSync } from "@/components/settings/SettingsClientSync";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { GamingAvatar } from "@/components/ui/GamingAvatar";
import { HeaderWalletBadge } from "@/components/worlds/HeaderWalletBadge";
import type { UserProfile } from "@/types/profile";

type AppNavKey =
  | "home"
  | "worlds"
  | "ai-tutor"
  | "battle"
  | "dashboard"
  | "leaderboard"
  | "settings";

interface AppHeaderProps {
  isAuthenticated: boolean;
  profile: UserProfile | null;
  completedLevelsCount?: number;
  activePath?: AppNavKey;
}

export function AppHeader({
  isAuthenticated,
  profile,
  completedLevelsCount = 0,
  activePath = "worlds",
}: AppHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: {
    key: AppNavKey;
    label: string;
    href: string;
    icon: typeof Home;
  }[] = [
    { key: "home", label: "Home", href: "/", icon: Home },
    { key: "worlds", label: "Explore Worlds", href: "/worlds", icon: Compass },
    { key: "ai-tutor", label: "AI Tutor", href: "/ai-tutor", icon: Bot },
    { key: "battle", label: "Coding Battle", href: "/battle", icon: Swords },
    { key: "leaderboard", label: "Leaderboard", href: "/leaderboard", icon: Trophy },
    { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--cv-border)] bg-[var(--cv-surface)]">
      <SettingsClientSync isAuthenticated={isAuthenticated} />
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-4 xl:gap-6 xl:px-8">
        {/* Left: Logo */}
        <div className="flex shrink-0 items-center">
          <BrandLogo href="/" size="sm" />
        </div>

        {/* Center: Primary Navigation (never overlaps left logo or right profile) */}
        <nav
          aria-label="Platform Navigation"
          className="hidden min-w-0 items-center justify-center gap-0.5 lg:flex xl:gap-1.5 2xl:gap-2"
        >
          {navItems.map((item) => {
            const isActive = activePath === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`relative inline-flex h-16 shrink-0 items-center whitespace-nowrap px-2 text-[12px] font-medium tracking-[0.03em] transition-colors xl:px-2.5 xl:text-[13px] 2xl:px-3.5 ${
                  isActive
                    ? "text-[var(--cv-rose)]"
                    : "text-[var(--cv-muted)] hover:text-[var(--cv-text)]"
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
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
                  avatar={profile.avatar}
                  initialXp={profile.xp}
                  initialCoins={profile.coins}
                  initialCompletedLevels={completedLevelsCount}
                />
              )}

              <Link
                href="/settings"
                aria-label="Settings"
                title="Settings"
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xs border transition-colors ${
                  activePath === "settings"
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
              <Link
                href="/login"
                className="whitespace-nowrap rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="whitespace-nowrap rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile & Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-text)] hover:border-[var(--cv-rose)] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-4 lg:hidden">
          {isAuthenticated && profile && (
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="mb-3 flex items-center justify-between gap-3 border border-[var(--cv-border)] bg-[var(--cv-ivory)] p-3 sm:hidden"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <GamingAvatar
                  avatarId={profile.avatar}
                  completedLevels={completedLevelsCount}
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

          <nav aria-label="Mobile Platform Navigation" className="grid gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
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
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  activePath === "settings"
                    ? "border-l-2 border-[var(--cv-rose)] bg-[var(--cv-ivory)] text-[var(--cv-rose)]"
                    : "text-[var(--cv-text)] hover:bg-[var(--cv-ivory)]"
                }`}
              >
                <Settings className="h-4 w-4 text-[var(--cv-sage)]" />
                <span>Settings &amp; Profile</span>
              </Link>
            )}
          </nav>

          {isAuthenticated ? (
            <div className="mt-3 border-t border-[var(--cv-border)] pt-3 sm:hidden">
              <form action={signOutAction}>
                <button
                  type="submit"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-ivory)] px-4 py-2.5 text-xs font-medium text-[var(--cv-rose)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </form>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[var(--cv-border)] pt-3 sm:hidden">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2 text-xs font-medium uppercase tracking-wider text-[var(--cv-text)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-3 py-2 text-xs font-medium uppercase tracking-wider text-white"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
