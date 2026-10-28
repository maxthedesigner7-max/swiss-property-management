// Reconstructed from the production build (module 317153).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = process.env.CRON_SECRET;
  const r = e.headers.get("authorization");
  if (!t || r !== `Bearer ${t}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const o = `Daily automation didn't run — ${new Date().toISOString().slice(0, 10)}`;
  const i = await prisma.notification.findFirst({ where: { type: "SYSTEM_ALERT", title: o } });
  if (!i) {
    await prisma.notification.create({
      data: {
        type: "SYSTEM_ALERT",
        title: o,
        message:
          "The 06:00 daily-jobs cron (rent generation, lease-expiry, reminders, dunning) has no completed run logged for today. Check the server — daily-jobs.sh may not have fired.",
        userId: null,
      },
    });
  }
  return NextResponse.json({ ok: true, alreadyAlerted: !!i });
});
export const dynamic = "force-dynamic";
