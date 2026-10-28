// Reconstructed from the production build (module 943850).
import { addDays } from "date-fns";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { addMonthsUTC } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = process.env.CRON_SECRET;
  const r = e.headers.get("authorization");
  if (!t || r !== `Bearer ${t}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const o = new Date();
  o.setHours(0, 0, 0, 0);
  const d = addDays(o, 40);
  const l = await prisma.lease.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true,
      startDate: true,
      endDate: true,
      rentAmount: true,
      payments: { orderBy: { dueDate: "desc" }, take: 1, select: { dueDate: true } },
    },
  });
  let u = 0;
  let c = 0;
  const p = [];
  for (let e of l) {
    try {
      const t = e.payments[0];
      let r = t ? addMonthsUTC(new Date(t.dueDate), 1) : new Date(e.startDate);
      const n = [];
      for (
        ;
        r <= d &&
        !(e.endDate && r > new Date(e.endDate)) &&
        (n.push({ leaseId: e.id, amount: Number(e.rentAmount), dueDate: r, status: "PENDING" }),
        !(n.length >= 12));

      ) {
        r = addMonthsUTC(r, 1);
      }
      if (n.length > 0) {
        const e = await prisma.payment.createMany({ data: n, skipDuplicates: true });
        if (e.count > 0) {
          u++;
          c += e.count;
        }
      }
    } catch (t) {
      p.push({ leaseId: e.id, error: t instanceof Error ? t.message : String(t) });
    }
  }
  return NextResponse.json({
    ok: true,
    leasesChecked: l.length,
    leasesExtended: u,
    paymentsCreated: c,
    errors: p,
    timestamp: new Date().toISOString(),
  });
});
export const runtime = "nodejs";
