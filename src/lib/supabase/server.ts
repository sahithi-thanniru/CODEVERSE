import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";

/**
 * Creates a per-request Supabase client for Server Components, Server Actions,
 * and Route Handlers using Next.js async `cookies()`.
 */
export async function createClient() {
  const { supabaseUrl, supabasePublishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where response headers cannot be mutated.
          // Safe to ignore when session refresh is handled by proxy/middleware.
        }
      },
    },
  });
}
