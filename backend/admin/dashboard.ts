import "server-only";

import { connection } from "next/server";
import { bookingFields, courtFields } from "@/backend/bookings/service";
import { getAdminAccess } from "./access";

export type AdminSearchParams = Promise<{ notice?: string | string[] }>;

export async function getAdminDashboardData(searchParams: AdminSearchParams) {
  await connection();
  const access = await getAdminAccess();
  if (access === "unavailable") return { status: "unavailable" as const };

  const { notice } = await searchParams;
  if (access === "anonymous") return { status: access, notice };
  if (access === "forbidden") return { status: access, notice };

  const [courts, bookings] = await Promise.all([
    access.supabase.from("courts").select(courtFields).order("name"),
    access.supabase.from("bookings").select(bookingFields).order("created_at", { ascending: false }).limit(20),
  ]);

  return { status: "admin" as const, notice, courts, bookings };
}