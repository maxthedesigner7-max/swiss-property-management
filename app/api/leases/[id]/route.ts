import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { getCompany } from "@/lib/company";
import { clearFuturePendingPayments, reconcileLeaseSchedule } from "@/lib/payment-schedule";
import { VAT_BRAND, rateFor, restampLeaseBillsVat } from "@/lib/vat";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const updateLeaseSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional().nullable(),
  rentAmount: z.number().positive().max(1e7).optional(),
  depositAmount: z.number().positive().max(1e7).optional().nullable(),
  depositPaid: z.boolean().optional(),
  status: z.enum(["ACTIVE", "EXPIRED", "TERMINATED"]).optional(),
  vatRate: z.number().min(0).max(0.25).optional(),
  vatTreatment: z.enum(["EXEMPT", "STANDARD", "ZERO_RATED"]).optional(),
  lateFeePercent: z.number().min(0).max(1).optional().nullable(),
  lateFeeGraceDays: z.number().int().min(0).max(90).optional().nullable(),
  agentName: z.string().max(200).optional().nullable(),
  agentContact: z.string().max(200).optional().nullable(),
  commissionRate: z.number().min(0).max(100).optional().nullable(),
});
export const GET = withErrorHandler(async function GET(request, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const lease = await prisma.lease.findUnique({
    where: { id: id },
    include: {
      tenant: true,
      unit: { include: { property: true } },
      payments: { orderBy: { dueDate: "desc" } },
      documents: true,
      depositRefund: true,
    },
  });
  if (!lease) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const activeBrand = await getActiveBrand();
  return activeBrand && lease.unit.property.brand !== activeBrand
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(lease);
});
export const PATCH = withErrorHandler(async function PATCH(request, { params }) {
  let body;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = updateLeaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { startDate, endDate, status, ...otherFields } = parsed.data;
  if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
    return NextResponse.json({ error: "Start date must be before end date" }, { status: 400 });
  }
  const existing = await prisma.lease.findUnique({
    where: { id: id },
    select: {
      unitId: true,
      status: true,
      vatTreatment: true,
      vatRate: true,
      unit: { select: { property: { select: { brand: true } } } },
    },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const activeBrand = await getActiveBrand();
  if (activeBrand && existing.unit.property.brand !== activeBrand) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  // Re-activating an ended lease must not put a second active lease on the unit.
  if (status === "ACTIVE" && existing.status !== "ACTIVE") {
    const otherActiveLease = await prisma.lease.findFirst({
      where: { unitId: existing.unitId, status: "ACTIVE", id: { not: id } },
      select: { id: true },
    });
    if (otherActiveLease) {
      return NextResponse.json({ error: "This unit already has another active lease" }, { status: 409 });
    }
  }
  // VAT treatment and rate move together: an older client may send only vatRate.
  const vatChanged = otherFields.vatTreatment !== undefined || otherFields.vatRate !== undefined;
  if (vatChanged) {
    const treatment =
      existing.unit.property.brand !== VAT_BRAND
        ? "EXEMPT" // Swiss Homes is not VAT registered
        : (otherFields.vatTreatment ??
          (otherFields.vatRate !== undefined ? (otherFields.vatRate > 0 ? "STANDARD" : "EXEMPT") : existing.vatTreatment));
    otherFields.vatTreatment = treatment;
    otherFields.vatRate = rateFor(treatment, await getCompany(), otherFields.vatRate ?? existing.vatRate);
  }
  const termsChanged = undefined !== startDate || undefined !== endDate || undefined !== otherFields.rentAmount;
  const updatedLease = await prisma.$transaction(async (tx) => {
    const lease = await tx.lease.update({
      where: { id: id },
      data: {
        ...otherFields,
        ...(startDate ? { startDate: new Date(startDate) } : {}),
        ...(undefined !== endDate ? { endDate: endDate ? new Date(endDate) : null } : {}),
        ...(status ? { status: status } : {}),
      },
      include: { unit: true },
    });
    if (status === "TERMINATED" || status === "EXPIRED") {
      if (
        !(await tx.lease.findFirst({
          where: { unitId: lease.unitId, status: "ACTIVE", id: { not: id } },
          select: { id: true },
        }))
      ) {
        await tx.unit.update({
          where: { id: lease.unitId },
          data: { status: "VACANT", vacantSince: new Date() },
        });
      }
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      const clearAfter = status === "EXPIRED" && lease.endDate ? new Date(lease.endDate) : today;
      await clearFuturePendingPayments(tx, id, clearAfter);
    } else {
      if (status === "ACTIVE") {
        await tx.unit.update({
          where: { id: lease.unitId },
          data: { status: "OCCUPIED", vacantSince: null },
        });
      }
    }
    if (lease.status === "ACTIVE" && termsChanged) {
      await reconcileLeaseSchedule(tx, lease, { restampRent: undefined !== otherFields.rentAmount });
    }
    if (vatChanged) {
      // Open bills (nothing received, no tax invoice yet) follow the new VAT treatment.
      await restampLeaseBillsVat(tx, { ...lease, brand: existing.unit.property.brand }, await getCompany());
    }
    return lease;
  });
  return NextResponse.json(updatedLease);
});
export const DELETE = withErrorHandler(async function DELETE(request, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const lease = await prisma.lease.findUnique({
    where: { id: id },
    include: {
      _count: { select: { payments: true } },
      unit: { select: { property: { select: { brand: true } } } },
    },
  });
  if (!lease) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const activeBrand = await getActiveBrand();
  return activeBrand && lease.unit.property.brand !== activeBrand
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : lease._count.payments > 0
      ? NextResponse.json(
          {
            error:
              "Cannot delete a lease that has payment records. Set the status to TERMINATED instead to preserve financial history.",
          },
          { status: 409 },
        )
      : (await prisma.$transaction(async (tx) => {
          await tx.lease.delete({ where: { id: id } });
          if (!(await tx.lease.findFirst({ where: { unitId: lease.unitId, status: "ACTIVE" } }))) {
            await tx.unit.update({ where: { id: lease.unitId }, data: { status: "VACANT" } });
          }
        }),
        NextResponse.json({ success: true }));
});
