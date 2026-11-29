import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/shared/supabase/public-env";
import { uncachedFetch } from "./server";

export function createSupabaseServiceClient() {
  const config = getSupabasePublicConfig();
  const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!config || !secretKey || !/^sb_secret_[A-Za-z0-9_-]+$/.test(secretKey)) return null;
  return createClient(config.url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: uncachedFetch },
  });
}