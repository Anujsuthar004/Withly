import { z } from "zod";
import { campaign, uiEvents } from "@/lib/growth";
import { getRequestMeta, enforceRateLimit } from "@/lib/security";
import { getSupabaseAdminClientOrNull } from "@/lib/supabase/admin";
import { getAuthenticatedUser } from "@/lib/supabase/queries";

export async function POST(request: Request) {
  const empty = () => new Response(null, { status: 204 });
  const db = getSupabaseAdminClientOrNull();
  if (!db || process.env.APP_ENV !== "production" || request.headers.get("sec-fetch-site") !== "same-origin"
      || !request.headers.get("content-type")?.startsWith("application/json")
      || Number(request.headers.get("content-length") ?? 0) > 1024) return empty();
  const body = await request.json().catch(() => null);
  const event = z.enum(uiEvents).safeParse(body?.event);
  if (!event.success) return empty();
  const limit = await enforceRateLimit({ action: "growth", identifier: (await getRequestMeta()).ip, limit: 90, windowMs: 60000 });
  if (!limit.ok) return empty();
  if (event.data === "day7_return") {
    const user = await getAuthenticatedUser();
    if (user) await db.rpc("record_day_seven", { account: user.id });
    return empty();
  }
  await db.from("app_event_logs").insert({ level: "info",category: "growth.ui",message: event.data,context: campaign(body?.campaign) });
  return empty();
}
