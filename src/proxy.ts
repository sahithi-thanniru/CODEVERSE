import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/onboarding",
  "/settings",
  "/battle",
  "/ai-tutor",
];
const AUTH_ONLY_PREFIXES = ["/login", "/register"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const { supabaseUrl, supabasePublishableKey } = getSupabaseEnv();

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
        Object.entries(headers).forEach(([key, value]) =>
          response.headers.set(key, value)
        );
      },
    },
  });

  // Always verify session on server with getUser() and refresh cookies cleanly
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  const copyCookiesToRedirect = (targetUrl: URL) => {
    const redirectResponse = NextResponse.redirect(targetUrl);
    redirectResponse.headers.set("Cache-Control", "no-store, must-revalidate");
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  };

  // Unauthenticated users cannot access protected routes
  if (!user && matchesPrefix(pathname, PROTECTED_PREFIXES)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return copyCookiesToRedirect(loginUrl);
  }

  // Handle /get-started smart entry route dynamically without clearing session
  if (pathname === "/get-started") {
    const targetUrl = request.nextUrl.clone();
    if (!user) {
      targetUrl.pathname = "/register";
      return copyCookiesToRedirect(targetUrl);
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", user.id)
      .maybeSingle();

    targetUrl.pathname = profile?.onboarding_completed
      ? "/dashboard"
      : "/onboarding";
    return copyCookiesToRedirect(targetUrl);
  }

  // Authenticated users: redirect away from login/register and enforce onboarding state
  if (user) {
    const isAuthRoute = matchesPrefix(pathname, AUTH_ONLY_PREFIXES);
    const isDashboardRoute =
      pathname === "/dashboard" || pathname.startsWith("/dashboard/");
    const isOnboardingRoute =
      pathname === "/onboarding" || pathname.startsWith("/onboarding/");

    if (isAuthRoute || isDashboardRoute || isOnboardingRoute) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", user.id)
        .maybeSingle();

      const hasCompletedOnboarding = Boolean(profile?.onboarding_completed);

      if (isAuthRoute) {
        const destUrl = request.nextUrl.clone();
        destUrl.pathname = hasCompletedOnboarding ? "/dashboard" : "/onboarding";
        destUrl.search = "";
        return copyCookiesToRedirect(destUrl);
      }

      if (isDashboardRoute && !profileError && !hasCompletedOnboarding) {
        const onboardingUrl = request.nextUrl.clone();
        onboardingUrl.pathname = "/onboarding";
        return copyCookiesToRedirect(onboardingUrl);
      }

      if (isOnboardingRoute && !profileError && hasCompletedOnboarding) {
        const dashboardUrl = request.nextUrl.clone();
        dashboardUrl.pathname = "/dashboard";
        return copyCookiesToRedirect(dashboardUrl);
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)",
  ],
};
