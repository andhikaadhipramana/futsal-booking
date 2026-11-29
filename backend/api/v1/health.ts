import { success } from "@/backend/http";

export function GET() {
  return success({ status: "ok" });
}