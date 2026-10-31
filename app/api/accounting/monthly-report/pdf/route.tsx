// Reconstructed from the production build (module 997719).
import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { MonthlyReportDocument } from "@/lib/pdf/MonthlyReportDocument";
import { getCompany } from "@/lib/company";
import { receivedBetweenWhere, receivedOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const d = new Date();
  const u = parseInt(searchParams.get("year") ?? String(d.getFullYear()), 10);
  const h = parseInt(searchParams.get("month") ?? String(d.getMonth() + 1), 10);
  const m = searchParams.get("propertyId");
  if (isNaN(u) || isNaN(h) || h < 1 || h > 12) {
    return NextResponse.json({ error: "Invalid year or month" }, { status: 400 });
  }
  if (t.user.role !== "ADMIN" && !m) {
    return NextResponse.json(
      { error: "propertyId is required for non-admin users" },
      { status: 403 },
    );
  }
  const y = new Date(u, h - 1, 1);
  const f = new Date(u, h, 1);
  const x = await getActiveBrand();
  if (!x) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  if (m) {
    const e = await prisma.property.findUnique({ where: { id: m }, select: { brand: true } });
    if (!e || e.brand !== x) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const g = m ? { id: m } : { brand: x };
  const w = { brand: x, ...(m ? { propertyId: m } : {}) };
  const [b, R, T, j, E] = await Promise.all([
    prisma.payment.findMany({
      where: { ...receivedBetweenWhere(y, f), lease: { unit: { property: g } } },
      include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
      orderBy: { paidDate: "asc" },
    }),
    prisma.expense.findMany({
      where: { date: { gte: y, lt: f }, property: g },
      include: { property: true },
      orderBy: { date: "asc" },
    }),
    prisma.journalEntry.findMany({
      where: { date: { gte: y, lt: f }, ...w },
      orderBy: { date: "asc" },
    }),
    prisma.bookingReservation.findMany({
      where: {
        status: { not: "CANCELLED" },
        payoutStatus: "RECEIVED",
        checkIn: { gte: y, lt: f },
        bookingAccount: { unit: { property: g } },
      },
      include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
      orderBy: { checkIn: "asc" },
    }),
    m
      ? prisma.property.findUnique({ where: { id: m }, select: { name: true } })
      : Promise.resolve(null),
  ]);
  let S = 0;
  let N = 0;
  let v = 0;
  let C = 0;
  let I = 0;
  const A = [];
  for (let e of b) {
    const t = Math.round(100 * receivedOf(e));
    S += t;
    const r = `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`;
    A.push({
      date: e.paidDate.toISOString(),
      type: "INCOME",
      description: `Rent \xb7 ${e.lease.unit.property.name} \xb7 Unit ${e.lease.unit.unitNumber} \xb7 ${r}${e.status === "PARTIAL" ? " (part payment)" : ""}`,
      reference: e.receiptNumber ?? "",
      amount: receivedOf(e),
    });
  }
  for (let e of j) {
    N += Math.round(100 * Number(e.netPayout));
    const t = e.bookingAccount?.unit;
    A.push({
      date: new Date(e.checkIn).toISOString(),
      type: "INCOME",
      description: `Short-term rental${t ? ` \xb7 ${t.property.name} \xb7 Unit ${t.unitNumber}` : ""}`,
      reference: "STR",
      amount: Number(e.netPayout),
    });
  }
  for (let e of R) {
    I += Math.round(100 * Number(e.amount));
    A.push({
      date: new Date(e.date).toISOString(),
      type: "EXPENSE",
      description: `${e.category}${e.description ? ` \xb7 ${e.description}` : ""}${e.property ? ` \xb7 ${e.property.name}` : ""}`,
      reference: e.vendor ?? "",
      amount: Number(e.amount),
    });
  }
  for (let e of T) {
    const t = Math.round(100 * Number(e.amount));
    if (e.type === "INCOME") {
      v += t;
      A.push({
        date: new Date(e.date).toISOString(),
        type: "INCOME",
        description: `${e.description}`,
        reference: e.reference ?? "",
        amount: Number(e.amount),
      });
    } else {
      if (e.type === "EXPENSE") {
        I += t;
        A.push({
          date: new Date(e.date).toISOString(),
          type: "EXPENSE",
          description: `${e.description}`,
          reference: e.reference ?? "",
          amount: Number(e.amount),
        });
      } else {
        if (e.type === "ADJUSTMENT") {
          C += t;
          A.push({
            date: new Date(e.date).toISOString(),
            type: "EXPENSE",
            description: `Adjustment \xb7 ${e.description}`,
            reference: e.reference ?? "",
            amount: Number(e.amount),
          });
        }
      }
    }
  }
  A.sort((e, t) => new Date(e.date).getTime() - new Date(t.date).getTime());
  const B = S + N + v - C;
  const D = B - I;
  const V = {
    period: new Date(u, h - 1, 1).toLocaleString("en-AE", { month: "long", year: "numeric" }),
    propertyName: E?.name ?? "All Properties",
    generatedAt: new Date().toISOString(),
    totals: {
      rentIncome: S / 100,
      strIncome: N / 100,
      otherIncome: v / 100,
      adjustments: C / 100,
      totalIncome: B / 100,
      expenses: I / 100,
      net: D / 100,
    },
    transactions: A,
  };
  const P = React.createElement(MonthlyReportDocument, { data: V, company: await getCompany() }) as never;
  const M = await renderToBuffer(P);
  const O = `monthly-report-${u}-${String(h).padStart(2, "0")}${m ? "-scoped" : ""}.pdf`;
  return new NextResponse(new Uint8Array(M), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${O}"`,
    },
  });
});
export const runtime = "nodejs";
