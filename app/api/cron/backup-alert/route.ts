// Reconstructed from the production build (module 261518).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = process.env.CRON_SECRET;
  const r = e.headers.get("authorization");
  if (!t || r !== `Bearer ${t}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const i = searchParams.get("ageHours") ?? "unknown";
  const s = `Database backup is stale — ${new Date().toISOString().slice(0, 10)}`;
  const l = await prisma.notification.findFirst({ where: { type: "SYSTEM_ALERT", title: s } });
  if (!l) {
    await prisma.notification.create({
      data: {
        type: "SYSTEM_ALERT",
        title: s,
        message: `The newest file in ~/backups/ is ${i} hours old, past the expected nightly cadence. Check that db_backup.sh's cron job is actually firing — it can fail silently (no log line at all) if the process never launches.`,
        userId: null,
      },
    });
  }
  return NextResponse.json({ ok: true, alreadyAlerted: !!l });
});
export const dynamic = "force-dynamic";
