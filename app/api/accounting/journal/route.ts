// Reconstructed from the production build (module 87170).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { generateInvoiceNumber } from "@/lib/invoice-number";
import { prisma } from "@/lib/prisma";
import { isNearIdenticalText } from "@/lib/text-similarity";
const h = z.object({
  date: z.string().min(1),
  type: z.enum(["INCOME", "EXPENSE", "ADJUSTMENT"]),
  category: z.string().min(1),
  description: z.string().min(1),
  amount: z.number().positive(),
  vatAmount: z.number().min(0).optional().nullable(),
  vendor: z.string().optional().nullable(),
  billedToName: z.string().optional().nullable(),
  propertyId: z.string().optional().nullable(),
  reference: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  confirmDuplicate: z.boolean().optional().default(false),
  generateInvoice: z.boolean().optional().default(false),
});
export const POST = withErrorHandler(async (e) => {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = await e.json();
  const s = h.safeParse(a);
  if (!s.success) {
    return NextResponse.json({ error: s.error.flatten() }, { status: 400 });
  }
  const { date, amount, vatAmount, propertyId, confirmDuplicate, generateInvoice, ...m } = s.data;
  const E = new Date(date);
  const v = await getActiveBrand();
  if (propertyId) {
    const e = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { brand: true },
    });
    if (!e || (v && e.brand !== v)) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  if (!confirmDuplicate) {
    const e = new Date(E);
    e.setHours(0, 0, 0, 0);
    const t = new Date(e);
    t.setDate(t.getDate() + 1);
    const a = (
      await prisma.journalEntry.findMany({
        where: {
          type: m.type,
          amount: amount,
          date: { gte: e, lt: t },
          brand: v ?? "SWISS_PROPERTIES",
        },
        select: { id: true, description: true, createdAt: true },
      })
    ).find((e) => isNearIdenticalText(e.description, m.description));
    if (a) {
      return NextResponse.json(
        {
          duplicate: true,
          match: { id: a.id, description: a.description, createdAt: a.createdAt },
        },
        { status: 409 },
      );
    }
  }
  const y = await prisma.journalEntry.create({
    data: {
      ...m,
      date: E,
      amount: amount,
      vatAmount: vatAmount ?? null,
      propertyId: propertyId || null,
      brand: v ?? "SWISS_PROPERTIES",
      createdBy: t.user.id,
    },
    include: { property: { select: { name: true } } },
  });
  if (generateInvoice) {
    const e = await generateInvoiceNumber(y.id);
    return NextResponse.json({ ...y, invoiceNumber: e }, { status: 201 });
  }
  return NextResponse.json(y, { status: 201 });
});
export const GET = withErrorHandler(async (e) => {
  let t;
  let a;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const l = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const u = searchParams.get("month");
  const d = searchParams.get("from");
  const p = searchParams.get("to");
  const h = searchParams.get("propertyId");
  const g = u ? parseInt(u, 10) : NaN;
  if (d && p) {
    t = new Date(`${d}T00:00:00.000Z`);
    const e = new Date(`${p}T00:00:00.000Z`);
    a = new Date(e.getTime() + 864e5);
  } else {
    if (!isNaN(g) && g >= 1 && g <= 12) {
      t = new Date(Date.UTC(l, g - 1, 1));
      a = new Date(Date.UTC(l, g, 1));
    } else {
      t = new Date(Date.UTC(l, 0, 1));
      a = new Date(Date.UTC(l + 1, 0, 1));
    }
  }
  if (isNaN(t.getTime()) || isNaN(a.getTime()) || t >= a) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }
  const R = await getActiveBrand();
  if (!R) {
    return NextResponse.json([]);
  }
  const w = await prisma.journalEntry.findMany({
    where: { brand: R, date: { gte: t, lt: a }, ...(h && h !== "ALL" ? { propertyId: h } : {}) },
    include: { property: { select: { name: true } } },
    orderBy: { date: "desc" },
  });
  return NextResponse.json(w);
});
