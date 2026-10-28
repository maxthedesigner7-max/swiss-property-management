// Reconstructed from the production build (module 783248).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { addMonthsUTC } from "@/lib/dates";
import { reconcileLeaseSchedule } from "@/lib/payment-schedule";
import { prisma } from "@/lib/prisma";
const w = z.object({
  leaseIds: z.array(z.string()).min(1).max(50),
  extensionMonths: z.number().int().min(1).max(24).default(12),
  keepRent: z.boolean().default(true),
  rentAdjustmentPct: z.number().min(-50).max(100).default(0),
});
export async function POST(e) {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = await e.json();
  const l = w.safeParse(a);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  const { leaseIds, extensionMonths, keepRent, rentAdjustmentPct } = l.data;
  const R = await getActiveBrand();
  const f = await prisma.lease.findMany({
    where: {
      id: { in: leaseIds },
      status: { in: ["ACTIVE", "EXPIRED"] },
      ...(R ? { unit: { property: { brand: R } } } : {}),
    },
    include: { unit: true },
  });
  const C = [];
  for (let e of f) {
    try {
      const t = e.endDate ? new Date(e.endDate) : new Date();
      const a = addMonthsUTC(t, extensionMonths);
      const n = keepRent
        ? Number(e.rentAmount)
        : Math.round(Number(e.rentAmount) * (1 + rentAdjustmentPct / 100) * 100) / 100;
      await prisma.$transaction(async (t) => {
        const r = await t.lease.update({
          where: { id: e.id },
          data: { endDate: a, status: "ACTIVE", rentAmount: n },
        });
        if (
          !(await t.lease.findFirst({
            where: { unitId: r.unitId, status: "ACTIVE", id: { not: r.id } },
            select: { id: true },
          }))
        ) {
          await t.unit.update({
            where: { id: r.unitId },
            data: { status: "OCCUPIED", vacantSince: null },
          });
        }
        await reconcileLeaseSchedule(t, r, { restampRent: !keepRent });
      });
      C.push({ leaseId: e.id, newEndDate: a.toISOString() });
    } catch (t) {
      C.push({ leaseId: e.id, newEndDate: "", error: String(t) });
    }
  }
  try {
    await logAudit(
      "BULK_RENEW",
      "Lease",
      leaseIds.join(","),
      t.user?.id,
      t.user?.name ?? undefined,
      { count: C.length, extensionMonths: extensionMonths, rentAdjustmentPct: rentAdjustmentPct },
    );
  } catch (e) {
    console.error("[audit] Failed to log Lease BULK_RENEW:", e);
  }
  return NextResponse.json({ results: C, renewed: C.filter((e) => !e.error).length });
}
