// Reconstructed from the production build (module 164514).
import { endOfMonth, startOfMonth } from "date-fns";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { getOwnerSession } from "@/lib/owner-auth";
import { balanceOf, receivedOf, sumMoney } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async () => {
  const e = await getOwnerSession();
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await prisma.propertyOwner.findUnique({
    where: { id: e.ownerId },
    include: {
      properties: {
        include: {
          property: {
            include: {
              units: {
                include: {
                  leases: {
                    where: { status: "ACTIVE" },
                    include: {
                      tenant: { select: { firstName: true, lastName: true, email: true } },
                    },
                  },
                },
              },
              expenses: {
                where: { date: { gte: startOfMonth(new Date()), lte: endOfMonth(new Date()) } },
              },
            },
          },
        },
      },
    },
  });
  if (!t) {
    return NextResponse.json({ error: "Owner not found" }, { status: 404 });
  }
  const r = t.properties.map((e) => e.propertyId);
  const l = new Date();
  const thisMonthsBills = {
    lease: { unit: { propertyId: { in: r } } },
    dueDate: { gte: startOfMonth(l), lte: endOfMonth(l) },
  };
  const monthTotals = await prisma.payment.findMany({
    where: thisMonthsBills,
    select: { amount: true, amountPaid: true, status: true },
  });
  const u = await prisma.payment.findMany({
    where: thisMonthsBills,
    include: {
      lease: {
        include: {
          tenant: { select: { firstName: true, lastName: true } },
          unit: { select: { unitNumber: true, property: { select: { name: true } } } },
        },
      },
    },
    orderBy: { dueDate: "desc" },
    take: 20,
  });
  const d = t.properties.map((e) => {
    const t = e.property;
    const r = t.units.length;
    const n = t.units.filter((e) => e.leases.length > 0).length;
    const a = t.units.flatMap((e) => e.leases).reduce((e, t) => e + Number(t.rentAmount), 0);
    const s = t.expenses.reduce((e, t) => e + Number(t.amount), 0);
    return {
      id: t.id,
      name: t.name,
      emirate: t.emirate,
      city: t.city,
      type: t.type,
      sharePercent: e.sharePercent,
      totalUnits: r,
      occupiedUnits: n,
      occupancyRate: r > 0 ? Math.round((n / r) * 100) : 0,
      monthlyRent: a * (e.sharePercent / 100),
      monthlyExpenses: s * (e.sharePercent / 100),
      units: t.units.map((e) => ({
        id: e.id,
        unitNumber: e.unitNumber,
        floor: e.floor,
        type: e.type,
        occupied: e.leases.length > 0,
        tenant: e.leases[0]?.tenant ?? null,
        rentAmount: e.leases[0] ? Number(e.leases[0].rentAmount) : null,
      })),
    };
  });
  const c = d.reduce((e, t) => e + t.monthlyRent, 0);
  const p = d.reduce((e, t) => e + t.monthlyExpenses, 0);
  const h = d.reduce((e, t) => e + t.totalUnits, 0);
  const m = d.reduce((e, t) => e + t.occupiedUnits, 0);
  const f = sumMoney(monthTotals.map(receivedOf));
  const x = sumMoney(monthTotals.map(balanceOf));
  return NextResponse.json({
    owner: {
      id: t.id,
      firstName: t.firstName,
      lastName: t.lastName,
      email: t.email,
      company: t.company,
    },
    kpis: {
      totalProperties: d.length,
      totalUnits: h,
      occupiedUnits: m,
      occupancyRate: h > 0 ? Math.round((m / h) * 100) : 0,
      totalMonthlyRent: c,
      totalMonthlyExpenses: p,
      netMonthlyIncome: c - p,
      collectedThisMonth: f,
      outstandingThisMonth: x,
    },
    properties: d,
    recentPayments: u.map((e) => ({
      id: e.id,
      amount: Number(e.amount),
      status: e.status,
      dueDate: e.dueDate.toISOString(),
      paidDate: e.paidDate?.toISOString() ?? null,
      tenant: `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`,
      unit: `${e.lease.unit.property.name} — Unit ${e.lease.unit.unitNumber}`,
    })),
  });
});
