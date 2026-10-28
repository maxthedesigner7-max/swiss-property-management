// Reconstructed from the production build (module 559858).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
const c = z.object({
  date: z.string().optional(),
  type: z.enum(["INCOME", "EXPENSE", "ADJUSTMENT"]).optional(),
  category: z.string().optional(),
  description: z.string().optional(),
  amount: z.number().positive().optional(),
  vatAmount: z.number().min(0).nullable().optional(),
  vendor: z.string().nullable().optional(),
  billedToName: z.string().nullable().optional(),
  propertyId: z.string().nullable().optional(),
  reference: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});
export const PATCH = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await e.json();
  const l = c.safeParse(s);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  const { date, ...p } = l.data;
  const h = await prisma.journalEntry.findUnique({ where: { id: id }, select: { brand: true } });
  if (!h) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const R = await getActiveBrand();
  if (R && h.brand !== R) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const v = await prisma.journalEntry.update({
    where: { id: id },
    data: { ...p, ...(date ? { date: new Date(date) } : {}) },
    include: { property: { select: { name: true } } },
  });
  return NextResponse.json(v);
});
export const DELETE = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await prisma.journalEntry.findUnique({ where: { id: id }, select: { brand: true } });
  if (!s) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const l = await getActiveBrand();
  return l && s.brand !== l
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : (await prisma.journalEntry.delete({ where: { id: id } }),
      NextResponse.json({ success: true }));
});
