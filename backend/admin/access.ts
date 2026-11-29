import "server-only";

import { createSupabaseSessionClient } from "@/backend/supabase/server";

export async function getAdminAccess(writable = false) {
  const supabase = await createSupabaseSessionClient(writable);
  if (!supabase) return "unavailable" as const;
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError?.status === 429 || (authError?.status ?? 0) >= 500) return "unavailable" as const;
  if (authError || !user) return "anonymous" as const;
  const { data, error } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (error) return "unavailable" as const;
  return data?.role === "admin" ? { supabase } : "forbidden" as const;
}