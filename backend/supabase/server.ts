import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabasePublicConfig } from "@/shared/supabase/public-env";

export function uncachedFetch(input: RequestInfo | URL, init?: RequestInit) {
  return fetch(input, { ...init, cache: "no-store", signal: init?.signal ?? AbortSignal.timeout(8000) });
}

export function createSupabasePublicServerClient() {
  const config = getSupabasePublicConfig();
  if (!config) return null;
  return createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: uncachedFetch },
  });
}

export async function createSupabaseSessionClient(writable = false) {
  const config = getSupabasePublicConfig();
  if (!config) return null;
  const store = await cookies();
  return createServerClient(config.url, config.publishableKey, {
    global: { fetch: uncachedFetch },
    cookies: {
      getAll: () => store.getAll(),
      // Server Components cannot persist a refresh; the admin Proxy does it before render.
      setAll: (items) => {
        if (writable) for (const { name, value, options } of items) store.set(name, value, options);
      },
    },
  });
}