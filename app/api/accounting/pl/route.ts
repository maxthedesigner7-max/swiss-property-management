// Reconstructed from the production build (module 66371).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { receivedBetweenWhere, receivedOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const n = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const s = searchParams.get("propertyId");
  const u = new Date(Date.UTC(n, 0, 1));
  const d = new Date(Date.UTC(n + 1, 0, 1));
  const c = await getActiveBrand();
  const p = {
    year: n,
    propertyId: s ?? null,
    months: Array.from({ length: 12 }, (e, t) => ({
      month: t + 1,
      income: 0,
      rentIncome: 0,
      strIncome: 0,
      strFees: 0,
      otherIncome: 0,
      adjustments: 0,
      expenses: 0,
      net: 0,
    })),
    totals: {
      income: 0,
      rentIncome: 0,
      strIncome: 0,
      strFees: 0,
      otherIncome: 0,
      adjustments: 0,
      expenses: 0,
      net: 0,
    },
  };
  if (!c) {
    return NextResponse.json(p);
  }
  if (s) {
    const e = await prisma.property.findUnique({ where: { id: s }, select: { brand: true } });
    if (!e || e.brand !== c) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const h = s ? { propertyId: s } : { property: { brand: c } };
  const m = s
    ? { lease: { unit: { propertyId: s } } }
    : { lease: { unit: { property: { brand: c } } } };
  const f = s
    ? { bookingAccount: { unit: { propertyId: s } } }
    : { bookingAccount: { unit: { property: { brand: c } } } };
  const [y, R, g, w] = await Promise.all([
    prisma.payment.findMany({
      where: { ...receivedBetweenWhere(u, d), ...m },
      select: { amount: true, amountPaid: true, status: true, paidDate: true },
    }),
    prisma.expense.findMany({
      where: { date: { gte: u, lt: d }, ...h },
      select: { amount: true, date: true },
    }),
    prisma.journalEntry.findMany({
      where: { date: { gte: u, lt: d }, brand: c, ...(s ? { propertyId: s } : {}) },
      select: { amount: true, date: true, type: true },
    }),
    prisma.bookingReservation.findMany({
      where: {
        status: { not: "CANCELLED" },
        payoutStatus: "RECEIVED",
        checkIn: { gte: u, lt: d },
        ...f,
      },
      select: { netPayout: true, commission: true, checkIn: true },
    }),
  ]);
  const v = Array(12).fill(0);
  const E = Array(12).fill(0);
  const A = Array(12).fill(0);
  const C = Array(12).fill(0);
  const I = Array(12).fill(0);
  const x = Array(12).fill(0);
  for (let e of y) {
    const t = new Date(e.paidDate).getMonth();
    v[t] += Math.round(100 * receivedOf(e));
  }
  for (let e of w) {
    const t = new Date(e.checkIn).getMonth();
    E[t] += Math.round(100 * Number(e.netPayout));
    A[t] += Math.round(100 * Number(e.commission));
  }
  for (let e of R) {
    const t = new Date(e.date).getMonth();
    x[t] += Math.round(100 * Number(e.amount));
  }
  for (let e of g) {
    const t = new Date(e.date).getMonth();
    const n = Math.round(100 * Number(e.amount));
    if (e.type === "INCOME") {
      C[t] += n;
    } else {
      if (e.type === "EXPENSE") {
        x[t] += n;
      } else {
        if (e.type === "ADJUSTMENT") {
          I[t] += n;
        }
      }
    }
  }
  const b = Array.from({ length: 12 }, (e, t) => {
    const n = v[t] + E[t] + C[t] - I[t];
    const r = x[t];
    return {
      month: t + 1,
      income: n / 100,
      rentIncome: v[t] / 100,
      strIncome: E[t] / 100,
      strFees: A[t] / 100,
      otherIncome: C[t] / 100,
      adjustments: I[t] / 100,
      expenses: r / 100,
      net: (n - r) / 100,
    };
  });
  const N = v.reduce((e, t) => e + t, 0);
  const S = E.reduce((e, t) => e + t, 0);
  const P = A.reduce((e, t) => e + t, 0);
  const T = C.reduce((e, t) => e + t, 0);
  const M = I.reduce((e, t) => e + t, 0);
  const _ = N + S + T - M;
  const D = x.reduce((e, t) => e + t, 0);
  return NextResponse.json({
    year: n,
    propertyId: s ?? null,
    months: b,
    totals: {
      income: _ / 100,
      rentIncome: N / 100,
      strIncome: S / 100,
      strFees: P / 100,
      otherIncome: T / 100,
      adjustments: M / 100,
      expenses: D / 100,
      net: (_ - D) / 100,
    },
  });
});
