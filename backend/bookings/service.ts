import "server-only";

import { createHash } from "node:crypto";
import { createSupabasePublicServerClient } from "@/backend/supabase/server";
import { createSupabaseServiceClient } from "@/backend/supabase/service";
import { ApiError, badInput, notFound, unavailable } from "@/backend/http";
import type { parseBooking } from "@/backend/validation";

export const bookingFields = "id, booking_code, court_id, booking_date, start_time, end_time, total_price, status, created_at, updated_at";
export const courtFields = "id, name, description, price_normal, price_peak, opening_time, closing_time, is_active, created_at, updated_at";

type Owner = { column: "api_client_id" | "customer_id"; id: string };

export async function bookingAccess(request: Request) {
  const key = request.headers.get("x-api-key");
  const authorization = request.headers.get("authorization");
  const unauthorized = () => new ApiError(401, "UNAUTHORIZED", "Kredensial booking tidak tersedia atau tidak valid.");
  if (key !== null && authorization !== null) throw badInput("Kirim hanya satu jenis kredensial.");
  if (key === null && authorization === null) throw unauthorized();
  let owner: Owner;
  const service = createSupabaseServiceClient();
  if (key !== null) {
    if (!/^bf_[a-f0-9]{64}$/.test(key)) throw unauthorized();
    if (!service) throw unavailable();
    const hash = createHash("sha256").update(key).digest("hex");
    const { data, error } = await service.from("api_clients").select("id").eq("api_key_hash", hash).eq("is_active", true).maybeSingle();
    if (error) throw unavailable();
    if (!data) throw unauthorized();
    owner = { column: "api_client_id", id: data.id };
  } else {
    const token = authorization?.match(/^Bearer ([A-Za-z0-9_.-]{1,8192})$/i)?.[1];
    if (!token) throw unauthorized();
    const authClient = createSupabasePublicServerClient();
    if (!authClient || !service) throw unavailable();
    const { data, error } = await authClient.auth.getUser(token);
    if (error && (!error.status || error.status === 429 || error.status >= 500)) throw unavailable();
    if (error || !data.user) throw unauthorized();
    owner = { column: "customer_id", id: data.user.id };
  }
  return { service, owner };
}

export async function createBooking(access: Awaited<ReturnType<typeof bookingAccess>>, input: NonNullable<ReturnType<typeof parseBooking>>) {
  const { service, owner } = access;
  const { data, error } = await service.rpc("create_booking", {
    p_customer_id: owner.column === "customer_id" ? owner.id : null,
    p_api_client_id: owner.column === "api_client_id" ? owner.id : null,
    p_court_id: input.court_id,
    p_booking_date: input.booking_date,
    p_start_time: input.start_time,
    p_end_time: input.end_time,
  }).select(bookingFields).single();
  if (error) {
    if (error.code === "23P01") throw new ApiError(409, "SLOT_UNAVAILABLE", "Jadwal bertabrakan dengan booking lain.");
    if (error.code === "22023") throw badInput("Jadwal harus di masa depan (maksimum 90 hari) dan dalam jam operasional WIB.");
    if (error.code === "P0002") throw notFound("Lapangan aktif tidak ditemukan.");
    if (error.code === "42501") throw new ApiError(403, "FORBIDDEN", "Akun atau integrasi tidak dapat membuat booking.");
    throw unavailable();
  }
  return data;
}