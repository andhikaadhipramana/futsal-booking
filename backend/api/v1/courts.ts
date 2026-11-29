import { connection } from "next/server";
import { courtFields } from "@/backend/bookings/service";
import { handle, pagination, success, unavailable } from "@/backend/http";
import { createSupabasePublicServerClient } from "@/backend/supabase/server";

export function GET(request: Request) {
  return handle(async () => {
    await connection();
    const { limit, offset } = pagination(request);
    const supabase = createSupabasePublicServerClient();
    if (!supabase) throw unavailable();
    const { data, error } = await supabase.from("courts").select(courtFields).eq("is_active", true)
      .order("name").range(offset, offset + limit - 1);
    if (error) throw unavailable();
    return success(data);
  });
}