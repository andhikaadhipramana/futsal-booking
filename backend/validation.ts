export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

function isCalendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function isWholeHour(value: unknown): value is string {
  return typeof value === "string" && /^(?:[01]\d|2[0-3]):00$/.test(value);
}

export function parseBooking(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  if (Object.keys(value).some((key) => !["court_id", "booking_date", "start_time", "end_time"].includes(key))) return null;
  const { court_id, booking_date, start_time, end_time } = value as Record<string, unknown>;
  if (!isUuid(court_id) || !isCalendarDate(booking_date) || !isWholeHour(start_time) || !isWholeHour(end_time) || start_time >= end_time) return null;
  return { court_id, booking_date, start_time, end_time };
}

export function parseCourt(form: FormData) {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const price = (key: string) => {
    const value = text(key);
    return /^[0-9]{1,9}$/.test(value) ? Number(value) : 0;
  };
  const name = text("name");
  const description = text("description");
  const price_normal = price("price_normal");
  const price_peak = price("price_peak");
  const opening_time = text("opening_time");
  const closing_time = text("closing_time");
  if (!name || name.length > 100 || description.length > 1000 ||
    [price_normal, price_peak].some((amount) => amount < 1 || amount > 100000000) ||
    !isWholeHour(opening_time) || !isWholeHour(closing_time) || opening_time >= closing_time) return null;
  return { name, description, price_normal, price_peak, opening_time, closing_time, is_active: form.get("is_active") === "on" };
}