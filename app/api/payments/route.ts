// Reconstructed from the production build (module 85500).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { generateNotifications } from "@/lib/notifications";
import { PaymentAmountError, reconcileAmountPaid } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
const f = z.object({
  leaseId: z.string(),
  amount: z.number().positive(),
  amountPaid: z.number().min(0).optional().nullable(),
  dueDate: z.string(),
  paidDate: z.string().optional().nullable(),
  status: z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]).default("PENDING"),
  method: z.enum(["BANK_TRANSFER", "CASH", "CARD", "CHEQUE"]).optional().nullable(),
  notes: z.string().optional().nullable(),
  force: z.boolean().optional(),
});
const y = z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]).optional();
export async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const r = y.safeParse(searchParams.get("status") ?? undefined);
  if (!r.success) {
    return NextResponse.json({ error: "Invalid status filter" }, { status: 400 });
  }
  const l = r.data;
  const p = searchParams.get("leaseId");
  const c = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const d = (c - 1) * 50;
  const m = await getActiveBrand();
  if (!m) {
    return NextResponse.json({ data: [], total: 0, page: c, pageSize: 50 });
  }
  const f = {
    lease: { unit: { property: { brand: m } } },
    ...(l ? { status: l } : {}),
    ...(p ? { leaseId: p } : {}),
  };
  generateNotifications().catch(() => {});
  const [h, g] = await Promise.all([
    prisma.payment.findMany({
      where: f,
      include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
      orderBy: { dueDate: "desc" },
      skip: d,
      take: 50,
    }),
    prisma.payment.count({ where: f }),
  ]);
  return NextResponse.json({ data: h, total: g, page: c, pageSize: 50 });
}
export async function POST(e) {
  let t;
  let r;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const o = f.safeParse(t);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const { dueDate, paidDate, force, ...m } = o.data;
  const y = new Date(dueDate);
  const h = await getActiveBrand();
  const g = await prisma.lease.findUnique({
    where: { id: m.leaseId },
    select: { unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!g || (h && g.unit.property.brand !== h)) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  if (!force) {
    const e = new Date(Date.UTC(y.getUTCFullYear(), y.getUTCMonth(), 1));
    const t = new Date(Date.UTC(y.getUTCFullYear(), y.getUTCMonth() + 1, 1));
    if (
      await prisma.payment.findFirst({
        where: { leaseId: m.leaseId, dueDate: { gte: e, lt: t } },
        select: { id: true },
      })
    ) {
      const e = y.toLocaleString("en-AE", { month: "long", year: "numeric", timeZone: "UTC" });
      return NextResponse.json(
        {
          error: `A bill already exists for this lease in ${e}. Mark that bill as paid instead, or choose "Add anyway" to record a second one.`,
          code: "DUPLICATE_MONTH",
        },
        { status: 409 },
      );
    }
  }
  try {
    r = reconcileAmountPaid({ amount: m.amount, amountPaid: m.amountPaid, status: m.status });
  } catch (e) {
    if (e instanceof PaymentAmountError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    throw e;
  }
  const C = await prisma.payment.create({
    data: { ...m, amountPaid: r, dueDate: y, paidDate: paidDate ? new Date(paidDate) : null },
  });
  return NextResponse.json(C, { status: 201 });
}
