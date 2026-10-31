// Reconstructed from the production build (module 457279).
import { subDays } from "date-fns";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { balanceOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { sendPushToTenant } from "@/lib/push";
export const GET = withErrorHandler(async (e) => {
  const t = process.env.CRON_SECRET;
  const r = e.headers.get("authorization");
  if (!t || r !== `Bearer ${t}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const i = new Date();
  const l = await prisma.payment.findMany({
    // Part-paid bills past their due date count too (the overdue sweep leaves them PARTIAL).
    where: {
      status: { in: ["OVERDUE", "PARTIAL"] },
      dueDate: { lt: i },
      lateFees: { none: {} },
      lease: { lateFeePercent: { not: null } },
    },
    include: {
      lease: { include: { tenant: true, unit: { include: { property: true } } } },
      lateFees: true,
    },
  });
  let u = 0;
  let d = 0;
  for (let e of l) {
    const { lateFeePercent, lateFeeGraceDays } = e.lease;
    if (!lateFeePercent) {
      d++;
      continue;
    }
    const a = lateFeeGraceDays ?? 5;
    const l = subDays(i, a);
    if (new Date(e.dueDate) > l) {
      d++;
      continue;
    }
    // Charged on the remaining balance, not the full bill.
    const c = balanceOf(e);
    if (c <= 0) {
      d++;
      continue;
    }
    const p = Math.round(c * lateFeePercent * 100) / 100;
    await prisma.lateFee.create({
      data: { paymentId: e.id, amount: p, percentage: 100 * lateFeePercent },
    });
    sendPushToTenant(e.lease.tenant.id, {
      title: "Late Fee Applied",
      body: `A late fee of AED ${p.toLocaleString()} has been added to your overdue payment for Unit ${e.lease.unit.unitNumber}.`,
      url: "/portal/dashboard?tab=payments",
      tag: `late-fee-${e.id}`,
    }).catch(() => {});
    u++;
  }
  return NextResponse.json({ applied: u, skipped: d, total: l.length });
});
