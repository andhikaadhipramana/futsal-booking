import { connection } from "next/server";
import { bookingAccess, bookingFields, createBooking } from "@/backend/bookings/service";
import { badInput, handle, pagination, readBookingJson, success, unavailable } from "@/backend/http";
import { parseBooking } from "@/backend/validation";

export function GET(request: Request) {
  return handle(async () => {
    await connection();
    const { service, owner } = await bookingAccess(request);
    const { limit, offset } = pagination(request);
    const { data, error } = await service.from("bookings").select(bookingFields).eq(owner.column, owner.id)
      .order("created_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + limit - 1);
    if (error) throw unavailable();
    return success(data);
  });
}

export function POST(request: Request) {
  return handle(async () => {
    const access = await bookingAccess(request);
    const input = parseBooking(await readBookingJson(request));
    if (!input) throw badInput("Kirim court_id (UUID), booking_date (YYYY-MM-DD), start_time dan end_time (HH:00) berurutan.");
    return success(await createBooking(access, input), 201);
  });
}