"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { trackPageView } from "@/lib/analytics";

/**
 * Tracks Next.js App Router client-side route transitions without duplicating
 * the initial page_view emitted by <GoogleAnalytics />.
 */
export function GoogleAnalyticsPageTracker() {
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;

    if (lastTrackedPathRef.current === null) {
      lastTrackedPathRef.current = pathname;
      return;
    }

    if (lastTrackedPathRef.current === pathname) {
      return;
    }

    lastTrackedPathRef.current = pathname;

    // Defer by one frame so Next.js metadata updates document.title first.
    const rafId = window.requestAnimationFrame(() => {
      trackPageView(pathname, document.title);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return null;
}
