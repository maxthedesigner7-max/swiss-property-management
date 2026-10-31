// Reconstructed from the production build (module 147141).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = z.object({
  billDate: z.string().min(1),
  amount: z.number().positive(),
  dueDate: z.string().min(1),
  notes: z.string().optional().nullable(),
});
async function d(e) {
  const t = await prisma.utility.findUnique({
    where: { id: e },
    select: { unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!t) {
    return false;
  }
  const a = await getActiveBrand();
  return !a || t.unit.property.brand === a;
}
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!(await d(id))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const o = await prisma.utilityBill.findMany({
    where: { utilityId: id },
    orderBy: { billDate: "desc" },
  });
  return NextResponse.json(o);
});
export const POST = withErrorHandler(async function POST(e, { params }) {
  let a;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!(await d(id))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const l = h.safeParse(a);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  if (new Date(l.data.dueDate) < new Date(l.data.billDate)) {
    return NextResponse.json({ error: "dueDate must be on or after billDate" }, { status: 400 });
  }
  const u = await prisma.utilityBill.create({
    data: {
      utilityId: id,
      billDate: new Date(l.data.billDate),
      amount: l.data.amount,
      dueDate: new Date(l.data.dueDate),
      status: "PENDING",
      notes: l.data.notes,
    },
  });
  return NextResponse.json(u, { status: 201 });
});
