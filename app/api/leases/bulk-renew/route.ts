import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { addMonthsUTC } from "@/lib/dates";
import { reconcileLeaseSchedule } from "@/lib/payment-schedule";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const bodySchema = z.object({
  leaseIds: z.array(z.string()).min(1).max(50),
  extensionMonths: z.number().int().min(1).max(24).default(12),
  keepRent: z.boolean().default(true),
  rentAdjustmentPct: z.number().min(-50).max(100).default(0),
});
export const POST = withErrorHandler(async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { leaseIds, extensionMonths, keepRent, rentAdjustmentPct } = parsed.data;
  const activeBrand = await getActiveBrand();
  const leases = await prisma.lease.findMany({
    where: {
      id: { in: leaseIds },
      status: { in: ["ACTIVE", "EXPIRED"] },
      ...(activeBrand ? { unit: { property: { brand: activeBrand } } } : {}),
    },
    include: { unit: true },
  });
  const results = [];
  for (let lease of leases) {
    try {
      // An expired lease whose unit has since been let again must not be revived:
      // that would put two active leases, and two rent schedules, on one unit.
      const otherActiveLease = await prisma.lease.findFirst({
        where: { unitId: lease.unitId, status: "ACTIVE", id: { not: lease.id } },
        select: { id: true },
      });
      if (otherActiveLease) {
        results.push({ leaseId: lease.id, newEndDate: "", error: "Unit already has another active lease" });
        continue;
      }
      const currentEnd = lease.endDate ? new Date(lease.endDate) : new Date();
      const newEndDate = addMonthsUTC(currentEnd, extensionMonths);
      const newRent = keepRent
        ? Number(lease.rentAmount)
        : Math.round(Number(lease.rentAmount) * (1 + rentAdjustmentPct / 100) * 100) / 100;
      await prisma.$transaction(async (tx) => {
        const renewed = await tx.lease.update({
          where: { id: lease.id },
          data: { endDate: newEndDate, status: "ACTIVE", rentAmount: newRent },
        });
        if (
          !(await tx.lease.findFirst({
            where: { unitId: renewed.unitId, status: "ACTIVE", id: { not: renewed.id } },
            select: { id: true },
          }))
        ) {
          await tx.unit.update({
            where: { id: renewed.unitId },
            data: { status: "OCCUPIED", vacantSince: null },
          });
        }
        await reconcileLeaseSchedule(tx, renewed, { restampRent: !keepRent });
      });
      results.push({ leaseId: lease.id, newEndDate: newEndDate.toISOString() });
    } catch (error) {
      results.push({ leaseId: lease.id, newEndDate: "", error: String(error) });
    }
  }
  try {
    await logAudit(
      "BULK_RENEW",
      "Lease",
      leaseIds.join(","),
      session.user?.id,
      session.user?.name ?? undefined,
      { count: results.length, extensionMonths: extensionMonths, rentAdjustmentPct: rentAdjustmentPct },
    );
  } catch (error) {
    console.error("[audit] Failed to log Lease BULK_RENEW:", error);
  }
  return NextResponse.json({ results: results, renewed: results.filter((result) => !result.error).length });
});
