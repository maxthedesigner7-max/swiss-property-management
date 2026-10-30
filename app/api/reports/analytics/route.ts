// Reconstructed from the production build (module 779697).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { computePortfolioMetrics, computePropertyMetrics } from "@/lib/metrics";
import { receivedOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = new Date();
  const a = new Date(t.getFullYear() - 1, t.getMonth(), t.getDate());
  const s = await getActiveBrand();
  if (!s) {
    return NextResponse.json(
      { data: [], portfolio: computePortfolioMetrics([]), asOf: t.toISOString() },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  const [d, c] = await Promise.all([
    prisma.property.findMany({
      where: { brand: s },
      select: {
        id: true,
        name: true,
        units: {
          select: { id: true, leases: { where: { status: "ACTIVE" }, select: { id: true } } },
        },
        valuations: {
          orderBy: { valuationDate: "desc" },
          take: 1,
          select: { estimatedValue: true },
        },
        expenses: { where: { date: { gte: a } }, select: { amount: true } },
      },
    }),
    prisma.payment.findMany({
      where: {
        status: { in: ["PAID", "PARTIAL"] },
        paidDate: { gte: a },
        lease: { unit: { property: { brand: s } } },
      },
      select: {
        amount: true,
        amountPaid: true,
        status: true,
        lease: { select: { unit: { select: { propertyId: true } } } },
      },
    }),
  ]);
  const p = new Map();
  for (let e of c) {
    const t = e.lease.unit.propertyId;
    p.set(t, (p.get(t) ?? 0) + Math.round(100 * receivedOf(e)));
  }
  const h = [];
  const R = d.map((e) => {
    const t = e.units.length;
    const a = e.units.filter((e) => e.leases.length > 0).length;
    const n = e.expenses.reduce((e, t) => e + Math.round(100 * Number(t.amount)), 0) / 100;
    const r = (p.get(e.id) ?? 0) / 100;
    const i = {
      estimatedValue: e.valuations[0] ? Number(e.valuations[0].estimatedValue) : null,
      annualRentIncome: r,
      annualExpenses: n,
      totalUnits: t,
      occupiedUnits: a,
    };
    h.push(i);
    return { propertyId: e.id, name: e.name, ...computePropertyMetrics(i) };
  });
  R.sort((e, t) => (t.capRate ?? -1) - (e.capRate ?? -1));
  return NextResponse.json(
    { data: R, portfolio: computePortfolioMetrics(h), asOf: t.toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
});
export const dynamic = "force-dynamic";
