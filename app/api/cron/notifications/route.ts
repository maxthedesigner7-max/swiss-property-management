// Reconstructed from the production build (module 696391).
import { NextResponse } from "next/server";
import { generateNotifications } from "@/lib/notifications";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET(e) {
  const t = e.headers.get("authorization");
  const r = process.env.CRON_SECRET;
  if (!r || t !== `Bearer ${r}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const e = await generateNotifications();
    return NextResponse.json({ ok: true, generated: e, timestamp: new Date().toISOString() });
  } catch (e) {
    console.error("[cron/notifications] Error:", e);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
});
