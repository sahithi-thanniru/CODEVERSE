"use client";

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
import { useState } from "react";
import { signOutAction } from "@/app/actions/auth";
import { SettingsClientSync } from "@/components/settings/SettingsClientSync";
import { BrandLogo } from "@/components/ui/BrandLogo";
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
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <BrandLogo href="/" size="sm" />

        {/* Desktop Navigation */}
        <nav
          aria-label="Platform Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const isActive = activePath === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`relative shrink-0 px-3.5 py-2 text-[13px] font-medium tracking-[0.04em] transition-colors ${
                  isActive
                    ? "text-[var(--cv-rose)]"
                    : "text-[var(--cv-muted)] hover:text-[var(--cv-text)]"
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 -bottom-[15px] h-0.5 bg-[var(--cv-rose)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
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
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xs border transition-colors ${
                  activePath === "settings"
                    ? "border-[var(--cv-rose)] bg-[var(--cv-rose-soft)] text-[var(--cv-rose)]"
                    : "border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-muted)] hover:border-[var(--cv-rose)] hover:text-[var(--cv-text)]"
                }`}
              >
                <Settings className="h-4 w-4" />
              </Link>

              <form action={signOutAction}>
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2 text-xs font-medium text-[var(--cv-muted)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/login"
                className="rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-[var(--cv-text)] transition-colors hover:border-[var(--cv-rose)] hover:text-[var(--cv-rose)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xs border border-[var(--cv-sage)] bg-[var(--cv-sage)] px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[var(--cv-sage-hover)]"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-xs border border-[var(--cv-border)] bg-[var(--cv-surface)] text-[var(--cv-text)] hover:border-[var(--cv-rose)] lg:hidden"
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
        <div className="border-t border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-3 lg:hidden">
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
        </div>
      )}
    </header>
  );
}
