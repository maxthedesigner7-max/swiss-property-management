// Reconstructed from the production build (module 105566).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { receivedBetweenWhere, receivedOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET(e) {
  let t;
  let a;
  const l = await getServerSession(authOptions);
  if (!l) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const u = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const p = searchParams.get("month");
  const c = searchParams.get("from");
  const h = searchParams.get("to");
  const g = searchParams.get("propertyId");
  if (l.user.role !== "ADMIN" && !g) {
    return NextResponse.json(
      { error: "propertyId is required for non-admin users" },
      { status: 403 },
    );
  }
  const f = p ? parseInt(p, 10) : NaN;
  if (c && h) {
    t = new Date(`${c}T00:00:00.000Z`);
    const e = new Date(`${h}T00:00:00.000Z`);
    a = new Date(e.getTime() + 864e5);
  } else {
    if (!isNaN(f) && f >= 1 && f <= 12) {
      t = new Date(Date.UTC(u, f - 1, 1));
      a = new Date(Date.UTC(u, f, 1));
    } else {
      t = new Date(Date.UTC(u, 0, 1));
      a = new Date(Date.UTC(u + 1, 0, 1));
    }
  }
  if (isNaN(t.getTime()) || isNaN(a.getTime()) || t >= a) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }
  const m = await getActiveBrand();
  if (!m) {
    return NextResponse.json({
      year: u,
      propertyId: g ?? null,
      from: t.toISOString(),
      to: a.toISOString(),
      entries: [],
      summary: { totalIncome: 0, totalExpenses: 0, net: 0, count: 0 },
    });
  }
  if (g) {
    const e = await prisma.property.findUnique({ where: { id: g }, select: { brand: true } });
    if (!e || e.brand !== m) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const R = await prisma.payment.findMany({
    where: {
      ...receivedBetweenWhere(t, a),
      lease: { unit: { property: g ? { id: g } : { brand: m } } },
    },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
    orderBy: { paidDate: "asc" },
  });
  const [y, w] = await Promise.all([
    prisma.expense.findMany({
      where: { date: { gte: t, lt: a }, property: g ? { id: g } : { brand: m } },
      include: { property: true },
      orderBy: { date: "asc" },
    }),
    prisma.journalEntry.findMany({
      where: { date: { gte: t, lt: a }, brand: m, ...(g ? { propertyId: g } : {}) },
      include: { property: { select: { name: true } } },
      orderBy: { date: "asc" },
    }),
  ]);
  const v = [];
  for (let e of R) {
    v.push({
      id: e.id,
      date: e.paidDate.toISOString(),
      type: "INCOME",
      description: `Rent — ${e.lease.tenant.firstName} ${e.lease.tenant.lastName}, Unit ${e.lease.unit.unitNumber}${e.status === "PARTIAL" ? " (part payment)" : ""}`,
      reference: e.receiptNumber ?? e.id,
      amount: receivedOf(e),
    });
  }
  for (let e of y) {
    v.push({
      id: e.id,
      date: e.date.toISOString(),
      type: "EXPENSE",
      description: e.description + (e.vendor ? ` (${e.vendor})` : ""),
      reference: e.category,
      amount: Number(e.amount),
    });
  }
  for (let e of w) {
    v.push({
      id: e.id,
      date: e.date.toISOString(),
      type: e.type,
      description: `[${e.type}] ${e.description}${e.reference ? ` \xb7 Ref: ${e.reference}` : ""}`,
      reference: e.reference ?? e.category,
      amount: Number(e.amount),
    });
  }
  v.sort((e, t) => new Date(e.date).getTime() - new Date(t.date).getTime());
  let E = 0;
  let N = 0;
  let S = 0;
  const C = v.map((e) => {
    const t = Math.round(100 * e.amount);
    if (e.type === "INCOME") {
      E += t;
      N += t;
    } else {
      E -= t;
      S += t;
    }
    return { ...e, balance: E / 100 };
  });
  const I = { totalIncome: N / 100, totalExpenses: S / 100, net: (N - S) / 100, count: C.length };
  return NextResponse.json({
    year: u,
    propertyId: g ?? null,
    from: t.toISOString(),
    to: a.toISOString(),
    entries: C,
    summary: I,
  });
});
