// Reconstructed from the production build (module 863257).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { clearFuturePendingPayments, reconcileLeaseSchedule } from "@/lib/payment-schedule";
import { prisma } from "@/lib/prisma";
const R = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional().nullable(),
  rentAmount: z.number().positive().max(1e7).optional(),
  depositAmount: z.number().positive().max(1e7).optional().nullable(),
  depositPaid: z.boolean().optional(),
  status: z.enum(["ACTIVE", "EXPIRED", "TERMINATED"]).optional(),
  vatRate: z.number().min(0).max(0.25).optional(),
  lateFeePercent: z.number().min(0).max(1).optional().nullable(),
  lateFeeGraceDays: z.number().int().min(0).max(90).optional().nullable(),
  agentName: z.string().max(200).optional().nullable(),
  agentContact: z.string().max(200).optional().nullable(),
  commissionRate: z.number().min(0).max(100).optional().nullable(),
});
export async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.lease.findUnique({
    where: { id: id },
    include: {
      tenant: true,
      unit: { include: { property: true } },
      payments: { orderBy: { dueDate: "desc" } },
      documents: true,
      depositRefund: true,
    },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const u = await getActiveBrand();
  return u && o.unit.property.brand !== u
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(o);
}
export async function PATCH(e, { params }) {
  let a;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const d = R.safeParse(a);
  if (!d.success) {
    return NextResponse.json({ error: d.error.flatten() }, { status: 400 });
  }
  const { startDate, endDate, status, ...m } = d.data;
  if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
    return NextResponse.json({ error: "Start date must be before end date" }, { status: 400 });
  }
  const f = await prisma.lease.findUnique({
    where: { id: id },
    select: { unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!f) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const v = await getActiveBrand();
  if (v && f.unit.property.brand !== v) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const E = undefined !== startDate || undefined !== endDate || undefined !== m.rentAmount;
  const x = await prisma.$transaction(async (e) => {
    const t = await e.lease.update({
      where: { id: id },
      data: {
        ...m,
        ...(startDate ? { startDate: new Date(startDate) } : {}),
        ...(undefined !== endDate ? { endDate: endDate ? new Date(endDate) : null } : {}),
        ...(status ? { status: status } : {}),
      },
      include: { unit: true },
    });
    if (status === "TERMINATED" || status === "EXPIRED") {
      if (
        !(await e.lease.findFirst({
          where: { unitId: t.unitId, status: "ACTIVE", id: { not: id } },
          select: { id: true },
        }))
      ) {
        await e.unit.update({
          where: { id: t.unitId },
          data: { status: "VACANT", vacantSince: new Date() },
        });
      }
      const a = new Date();
      a.setUTCHours(0, 0, 0, 0);
      const n = status === "EXPIRED" && t.endDate ? new Date(t.endDate) : a;
      await clearFuturePendingPayments(e, id, n);
    } else {
      if (status === "ACTIVE") {
        await e.unit.update({
          where: { id: t.unitId },
          data: { status: "OCCUPIED", vacantSince: null },
        });
      }
    }
    if (t.status === "ACTIVE" && E) {
      await reconcileLeaseSchedule(e, t, { restampRent: undefined !== m.rentAmount });
    }
    return t;
  });
  return NextResponse.json(x);
}
export async function DELETE(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.lease.findUnique({
    where: { id: id },
    include: {
      _count: { select: { payments: true } },
      unit: { select: { property: { select: { brand: true } } } },
    },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const u = await getActiveBrand();
  return u && o.unit.property.brand !== u
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : o._count.payments > 0
      ? NextResponse.json(
          {
            error:
              "Cannot delete a lease that has payment records. Set the status to TERMINATED instead to preserve financial history.",
          },
          { status: 409 },
        )
      : (await prisma.$transaction(async (e) => {
          await e.lease.delete({ where: { id: id } });
          if (!(await e.lease.findFirst({ where: { unitId: o.unitId, status: "ACTIVE" } }))) {
            await e.unit.update({ where: { id: o.unitId }, data: { status: "VACANT" } });
          }
        }),
        NextResponse.json({ success: true }));
}
