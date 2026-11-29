import "server-only";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export function unavailable() {
  return new ApiError(503, "BACKEND_UNAVAILABLE", "Backend belum siap atau sementara tidak tersedia.");
}

export function badInput(message: string) {
  return new ApiError(400, "INVALID_INPUT", message);
}

export function notFound(message: string) {
  return new ApiError(404, "NOT_FOUND", message);
}

const headers = { "Cache-Control": "private, no-store" };

export function success(data: unknown, status = 200) {
  return Response.json({ data, error: null }, { status, headers });
}

export async function handle(callback: () => Promise<Response>) {
  try {
    return await callback();
  } catch (cause) {
    const error = cause instanceof ApiError ? cause : new ApiError(500, "INTERNAL_ERROR", "Terjadi kesalahan internal.");
    return Response.json({ data: null, error: { code: error.code, message: error.message } }, { status: error.status, headers });
  }
}

export async function readBookingJson(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Gunakan Content-Type: application/json.");
  }
  const tooLarge = new ApiError(413, "PAYLOAD_TOO_LARGE", "Ukuran body maksimum 4096 byte.");
  if (Number(request.headers.get("content-length")) > 4096) throw tooLarge;
  const reader = request.body?.getReader();
  if (!reader) throw badInput("Body JSON wajib diisi.");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 4096) throw tooLarge;
      body += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    if (error instanceof ApiError) throw error;
    throw badInput("Body bukan JSON UTF-8 yang valid.");
  } finally {
    reader.releaseLock();
  }
}

export function pagination(request: Request) {
  const params = new URL(request.url).searchParams;
  const number = (key: string, fallback: number, min: number, max: number) => {
    const values = params.getAll(key);
    if (values.length === 0) return fallback;
    const value = Number(values[0]);
    if (values.length !== 1 || !/^\d{1,5}$/.test(values[0]) || value < min || value > max) throw badInput(`${key} tidak valid.`);
    return value;
  };
  if ([...params.keys()].some((key) => key !== "limit" && key !== "offset")) throw badInput("Parameter query tidak didukung.");
  return { limit: number("limit", 20, 1, 100), offset: number("offset", 0, 0, 10000) };
}