import { connection } from "next/server";
import { bookingAccess, bookingFields } from "@/backend/bookings/service";
import { badInput, handle, notFound, success, unavailable } from "@/backend/http";
import { isUuid } from "@/backend/validation";

export function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await connection();
    const { service, owner } = await bookingAccess(request);
    const { id } = await params;
    if (!isUuid(id)) throw badInput("ID booking harus UUID.");
    const { data, error } = await service.from("bookings").select(bookingFields).eq(owner.column, owner.id).eq("id", id).maybeSingle();
    if (error) throw unavailable();
    if (!data) throw notFound("Booking tidak ditemukan.");
    return success(data);
  });
}