// Reconstructed from the production build (module 213973).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { buildPaymentSchedule, installmentsPerYearSchema } from "@/lib/payment-schedule";
import { prisma } from "@/lib/prisma";
const p = z.object({
  newEndDate: z.string(),
  newRentAmount: z.number().positive(),
  installmentsPerYear: installmentsPerYearSchema.optional(),
});
export const POST = withErrorHandler(async (e, { params }) => {
  let a;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.lease.findUnique({
    where: { id: id },
    include: { unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!o) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const c = await getActiveBrand();
  if (c && o.unit.property.brand !== c) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const h = await e.json();
  const w = p.safeParse(h);
  if (!w.success) {
    return NextResponse.json({ error: w.error.flatten() }, { status: 400 });
  }
  const { newEndDate, newRentAmount } = w.data;
  const g = w.data.installmentsPerYear ?? o.installmentsPerYear;
  const f = new Date();
  f.setHours(0, 0, 0, 0);
  if (o.endDate) {
    (a = new Date(o.endDate)).setDate(a.getDate() + 1);
    a.setHours(0, 0, 0, 0);
  } else {
    a = f;
  }
  const C = await prisma.$transaction(async (e) => {
    await e.lease.update({ where: { id: id }, data: { status: "EXPIRED" } });
    const t = await e.lease.create({
      data: {
        tenantId: o.tenantId,
        unitId: o.unitId,
        startDate: a,
        endDate: new Date(newEndDate),
        rentAmount: newRentAmount,
        installmentsPerYear: g,
        depositAmount: null,
        depositPaid: false,
        status: "ACTIVE",
      },
      include: { tenant: true, unit: { include: { property: true } } },
    });
    await e.unit.update({
      where: { id: t.unitId },
      data: { status: "OCCUPIED", vacantSince: null },
    });
    const n = buildPaymentSchedule(t.id, a, new Date(newEndDate), newRentAmount, {
      installmentsPerYear: g,
    });
    if (n.length > 0) {
      await e.payment.createMany({ data: n, skipDuplicates: true });
    }
    return t;
  });
  return NextResponse.json(C, { status: 201 });
});
