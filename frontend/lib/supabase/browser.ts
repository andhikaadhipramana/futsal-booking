"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/shared/supabase/public-env";

export function createSupabaseBrowserClient() {
  const config = getSupabasePublicConfig();
  if (!config) throw new Error("Supabase belum dikonfigurasi.");
  return createBrowserClient(config.url, config.publishableKey);
}