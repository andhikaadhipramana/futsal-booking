"use server";

import { redirect } from "next/navigation";
import { getAdminAccess } from "@/backend/admin/access";
import { isUuid, parseCourt } from "@/backend/validation";
import { createSupabaseSessionClient } from "@/backend/supabase/server";
import { createSupabaseServiceClient } from "@/backend/supabase/service";

export async function signInAdmin(form: FormData) {
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" || password.length === 0 || password.length > 1024) redirect("/admin?notice=login");

  const supabase = await createSupabaseSessionClient(true);
  if (!supabase) redirect("/admin?notice=unavailable");
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) redirect("/admin?notice=login");
  if (typeof await getAdminAccess(true) === "string") {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/admin?notice=login");
  }
  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createSupabaseSessionClient(true);
  const result = await supabase?.auth.signOut({ scope: "local" });
  redirect(result?.error ? "/admin?notice=unavailable" : "/admin");
}

export async function saveCourt(form: FormData) {
  const access = await getAdminAccess(true);
  if (typeof access === "string") redirect("/admin?notice=denied");
  const id = form.get("id");
  const court = parseCourt(form);
  if (!court || (id !== null && !isUuid(id))) redirect("/admin?notice=invalid");

  const service = createSupabaseServiceClient();
  if (!service) redirect("/admin?notice=unavailable");
  const query = id === null ? service.from("courts").insert(court) : service.from("courts").update(court).eq("id", id);
  const { data, error } = await query.select("id").maybeSingle();
  if (error?.code === "23505") redirect("/admin?notice=duplicate");
  if (error || !data) redirect("/admin?notice=unavailable");
  redirect("/admin?notice=saved");
}