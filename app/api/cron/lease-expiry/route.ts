// Reconstructed from the production build (module 642311).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = e.headers.get("authorization");
  const r = process.env.CRON_SECRET;
  if (!r || t !== `Bearer ${r}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const o = new Date();
  o.setHours(0, 0, 0, 0);
  const s = await prisma.lease.findMany({
    where: { status: "ACTIVE", endDate: { lt: o, not: null } },
    include: { unit: true },
  });
  let i = 0;
  for (let e of s) {
    await prisma.$transaction([
      prisma.lease.update({ where: { id: e.id }, data: { status: "EXPIRED" } }),
      prisma.unit.update({
        where: { id: e.unitId },
        data: { status: "VACANT", vacantSince: new Date() },
      }),
    ]);
    i++;
  }
  return NextResponse.json({ ok: true, expiredCount: i, timestamp: new Date().toISOString() });
});
export const runtime = "nodejs";
