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
    authOnly?: boolean;
  }[] = [
    { key: "home", label: "Home", href: "/", icon: Home },
    { key: "worlds", label: "Coding Worlds", href: "/worlds", icon: Compass },
    {
      key: "ai-tutor",
      label: "AI Tutor",
      href: "/ai-tutor",
      icon: Bot,
      authOnly: true,
    },
    {
      key: "battle",
      label: "Coding Battle",
      href: "/battle",
      icon: Swords,
      authOnly: true,
    },
    {
      key: "dashboard",
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      authOnly: true,
    },
    {
      key: "leaderboard",
      label: "Leaderboard",
      href: "/leaderboard",
      icon: Trophy,
    },
    {
      key: "settings",
      label: "Settings",
      href: "/settings",
      icon: Settings,
      authOnly: true,
    },
  ];

  const visibleItems = navItems.filter(
    (item) => !item.authOnly || isAuthenticated
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050816]/85 backdrop-blur-xl">
      <SettingsClientSync isAuthenticated={isAuthenticated} />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <BrandLogo href="/" size="sm" />

        {/* Desktop Navigation (uses lg+ breakpoint so 768px tablet uses clean drawer without overflow) */}
        <nav
          aria-label="Platform Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors lg:px-3 lg:text-sm ${
                  isActive
                    ? "bg-cyan-400/15 text-cyan-300 ring-1 ring-inset ring-cyan-400/35"
                    : "text-slate-300 hover:bg-white/[0.05] hover:text-cyan-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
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

              <form action={signOutAction}>
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#0b1128] px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-400/50 hover:text-rose-200"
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
                className="rounded-lg border border-white/12 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg border border-cyan-300/35 bg-gradient-to-r from-purple-600 to-cyan-500 px-3 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-[#0b1128] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 lg:hidden"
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
        <div className="border-t border-white/10 bg-[#060b1d]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile Platform Navigation" className="grid gap-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-cyan-400/15 text-cyan-200 ring-1 ring-inset ring-cyan-400/35"
                      : "text-slate-200 hover:bg-white/[0.06] hover:text-cyan-300"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
