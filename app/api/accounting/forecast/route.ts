// Reconstructed from the production build (module 266746).
import { endOfMonth, format, startOfMonth } from "date-fns";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { addMonthsUTC } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
import { VAT_BRAND, vatActiveOn } from "@/lib/vat";
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = Math.min(parseInt(searchParams.get("months") ?? "12"), 24);
  const c = searchParams.get("propertyId") ?? undefined;
  const h = new Date();
  const m = await getActiveBrand();
  if (!m) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  if (c) {
    const e = await prisma.property.findUnique({ where: { id: c }, select: { brand: true } });
    if (!e || e.brand !== m) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const f = await prisma.lease.findMany({
    where: { status: "ACTIVE", unit: { property: c ? { id: c } : { brand: m } } },
    select: {
      id: true,
      rentAmount: true,
      vatRate: true,
      vatTreatment: true,
      endDate: true,
      unit: { select: { propertyId: true, property: { select: { name: true, brand: true } } } },
    },
  });
  const g = addMonthsUTC(h, -6);
  const [R, v] = await Promise.all([
    prisma.expense.aggregate({
      where: { date: { gte: g }, property: c ? { id: c } : { brand: m } },
      _sum: { amount: true },
    }),
    prisma.journalEntry.aggregate({
      where: { type: "EXPENSE", date: { gte: g }, brand: m, ...(c ? { propertyId: c } : {}) },
      _sum: { amount: true },
    }),
  ]);
  const w = (Number(R._sum.amount ?? 0) + Number(v._sum.amount ?? 0)) / 6;
  const y = [];
  const company = await getCompany();
  for (let e = 0; e < a; e++) {
    const t = addMonthsUTC(startOfMonth(h), e);
    endOfMonth(t);
    let a = 0;
    let n = 0;
    let r = 0;
    const vatOnThisMonth = vatActiveOn(company, t);
    for (let e of f) {
      if (!e.endDate || new Date(e.endDate) >= t) {
        const t = Number(e.rentAmount);
        // VAT only on standard-rated Swiss Properties rent, once VAT registration applies.
        const taxed = e.unit.property.brand === VAT_BRAND && e.vatTreatment === "STANDARD" && vatOnThisMonth;
        const o = taxed ? Math.round(t * (e.vatRate ?? 0) * 100) / 100 : 0;
        a += t;
        n += o;
        r++;
      }
    }
    const o = a + n;
    const s = o - w;
    y.push({
      month: format(t, "yyyy-MM"),
      monthLabel: format(t, "MMM yyyy"),
      expectedRent: Math.round(100 * a) / 100,
      vatAmount: Math.round(100 * n) / 100,
      totalIncome: Math.round(100 * o) / 100,
      estimatedExpenses: Math.round(100 * w) / 100,
      netCashFlow: Math.round(100 * s) / 100,
      activeLeases: r,
    });
  }
  const C = y.reduce((e, t) => e + t.expectedRent, 0);
  const E = y.reduce((e, t) => e + t.vatAmount, 0);
  const M = y.reduce((e, t) => e + t.estimatedExpenses, 0);
  const T = y.reduce((e, t) => e + t.netCashFlow, 0);
  return NextResponse.json({
    forecast: y,
    summary: {
      totalExpectedRent: Math.round(100 * C) / 100,
      totalVat: Math.round(100 * E) / 100,
      totalExpenses: Math.round(100 * M) / 100,
      totalNet: Math.round(100 * T) / 100,
      months: a,
    },
  });
});
