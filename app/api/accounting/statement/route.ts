// Reconstructed from the production build (module 450168).
import { renderToBuffer } from "@react-pdf/renderer";
import { endOfMonth, startOfMonth } from "date-fns";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { StatementDocument } from "@/lib/pdf/StatementDocument";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("propertyId");
  const m = parseInt(searchParams.get("month") ?? String(new Date().getMonth() + 1), 10);
  const h = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  if (!a) {
    return NextResponse.json({ error: "propertyId required" }, { status: 400 });
  }
  if (isNaN(m) || m < 1 || m > 12) {
    return NextResponse.json({ error: "Invalid month" }, { status: 400 });
  }
  if (isNaN(h) || h < 2e3 || h > 2100) {
    return NextResponse.json({ error: "Invalid year" }, { status: 400 });
  }
  const p = await prisma.property.findUnique({ where: { id: a } });
  if (!p) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  const y = await getActiveBrand();
  if (y && p.brand !== y) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  const g = startOfMonth(new Date(h, m - 1));
  const f = endOfMonth(new Date(h, m - 1));
  const w = await prisma.payment.findMany({
    where: { lease: { unit: { propertyId: a } }, dueDate: { gte: g, lte: f } },
    include: {
      lease: {
        include: {
          tenant: { select: { firstName: true, lastName: true } },
          unit: { select: { unitNumber: true } },
        },
      },
    },
    orderBy: { dueDate: "asc" },
  });
  const [T, j] = await Promise.all([
    prisma.expense.findMany({
      where: { propertyId: a, date: { gte: g, lte: f } },
      orderBy: { date: "asc" },
    }),
    prisma.journalEntry.findMany({
      where: { propertyId: a, type: "EXPENSE", date: { gte: g, lte: f } },
      orderBy: { date: "asc" },
    }),
  ]);
  const R = {
    property: {
      name: p.name,
      street: p.street,
      city: p.city,
      emirate: p.emirate,
      country: p.country,
    },
    period: { month: m, year: h },
    payments: w.map((e) => ({
      id: e.id,
      amount: Number(e.amount),
      amountPaid: Number(e.amountPaid),
      dueDate: e.dueDate.toISOString(),
      paidDate: e.paidDate?.toISOString() ?? null,
      status: e.status,
      method: e.method,
      receiptNumber: e.receiptNumber,
      unit: { unitNumber: e.lease.unit.unitNumber },
      tenant: { firstName: e.lease.tenant.firstName, lastName: e.lease.tenant.lastName },
    })),
    expenses: [
      ...T.map((e) => ({
        id: e.id,
        description: e.description,
        amount: Number(e.amount),
        date: e.date.toISOString(),
        category: e.category,
      })),
      ...j.map((e) => ({
        id: e.id,
        description: e.description,
        amount: Number(e.amount),
        date: e.date.toISOString(),
        category: e.category,
      })),
    ].sort((e, t) => new Date(e.date).getTime() - new Date(t.date).getTime()),
    generatedAt: new Date().toISOString(),
  };
  const b = React.createElement(StatementDocument, { data: R }) as never;
  const v = await renderToBuffer(b);
  const S = new Date(h, m - 1).toLocaleString("en-AE", { month: "long" });
  const N = `statement-${p.name.replace(/\s+/g, "-")}-${S}-${h}.pdf`;
  return new NextResponse(new Uint8Array(v), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${N}"`,
    },
  });
});
export const runtime = "nodejs";
