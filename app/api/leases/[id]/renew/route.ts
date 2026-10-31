import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { billRowsWithVat, buildPaymentSchedule, installmentsPerYearSchema } from "@/lib/payment-schedule";
import { prisma } from "@/lib/prisma";
const renewSchema = z.object({
  newEndDate: z.string(),
  newRentAmount: z.number().positive(),
  installmentsPerYear: installmentsPerYearSchema.optional(),
});
export const POST = withErrorHandler(async (request, { params }) => {
  let newStartDate;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const lease = await prisma.lease.findUnique({
    where: { id: id },
    include: { unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!lease) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const activeBrand = await getActiveBrand();
  if (activeBrand && lease.unit.property.brand !== activeBrand) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  // Renewing creates a new active lease; refuse if the unit already has one (e.g. this
  // lease was renewed before, or the unit has been let to someone else since).
  const otherActiveLease = await prisma.lease.findFirst({
    where: { unitId: lease.unitId, status: "ACTIVE", id: { not: lease.id } },
    select: { id: true },
  });
  if (otherActiveLease) {
    return NextResponse.json(
      { error: "This unit already has another active lease. Renew that lease instead." },
      { status: 409 },
    );
  }
  const body = await request.json();
  const parsed = renewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { newEndDate, newRentAmount } = parsed.data;
  const installmentsPerYear = parsed.data.installmentsPerYear ?? lease.installmentsPerYear;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (lease.endDate) {
    (newStartDate = new Date(lease.endDate)).setDate(newStartDate.getDate() + 1);
    newStartDate.setHours(0, 0, 0, 0);
  } else {
    newStartDate = today;
  }
  const renewedLease = await prisma.$transaction(async (tx) => {
    await tx.lease.update({ where: { id: id }, data: { status: "EXPIRED" } });
    const newLease = await tx.lease.create({
      data: {
        tenantId: lease.tenantId,
        unitId: lease.unitId,
        startDate: newStartDate,
        endDate: new Date(newEndDate),
        rentAmount: newRentAmount,
        installmentsPerYear,
        // The renewed lease keeps the unit's VAT treatment.
        vatTreatment: lease.vatTreatment,
        vatRate: lease.vatRate,
        depositAmount: null,
        depositPaid: false,
        status: "ACTIVE",
      },
      include: { tenant: true, unit: { include: { property: true } } },
    });
    await tx.unit.update({
      where: { id: newLease.unitId },
      data: { status: "OCCUPIED", vacantSince: null },
    });
    const schedule = buildPaymentSchedule(newLease.id, newStartDate, new Date(newEndDate), newRentAmount, {
      installmentsPerYear,
    });
    if (schedule.length > 0) {
      await tx.payment.createMany({ data: await billRowsWithVat(schedule, { ...newLease, brand: newLease.unit.property.brand }, tx), skipDuplicates: true });
    }
    return newLease;
  });
  return NextResponse.json(renewedLease, { status: 201 });
});
