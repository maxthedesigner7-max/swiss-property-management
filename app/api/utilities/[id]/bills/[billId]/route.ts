// Reconstructed from the production build (module 381123).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = z.object({
  status: z.enum(["PENDING", "PAID", "OVERDUE"]).optional(),
  paidDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
async function d(e, t) {
  const a = await prisma.utilityBill.findUnique({
    where: { id: e },
    select: {
      utilityId: true,
      utility: { select: { unit: { select: { property: { select: { brand: true } } } } } },
    },
  });
  if (!a || a.utilityId !== t) {
    return false;
  }
  const n = await getActiveBrand();
  return !n || a.utility.unit.property.brand === n;
}
export const PATCH = withErrorHandler(async function PATCH(e, { params }) {
  let a;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, billId } = await params;
  if (!(await d(billId, id))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const u = h.safeParse(a);
  if (!u.success) {
    return NextResponse.json({ error: u.error.flatten() }, { status: 400 });
  }
  const p = {};
  if (undefined !== u.data.status) {
    p.status = u.data.status;
    if (u.data.status === "PAID") {
      p.paidDate = u.data.paidDate ? new Date(u.data.paidDate) : new Date();
    }
  }
  if (undefined !== u.data.paidDate && u.data.status !== "PAID") {
    p.paidDate = u.data.paidDate ? new Date(u.data.paidDate) : null;
  }
  if (undefined !== u.data.notes) {
    p.notes = u.data.notes;
  }
  const R = await prisma.utilityBill.update({ where: { id: billId }, data: p });
  return NextResponse.json(R);
});
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, billId } = await params;
  return (await d(billId, id))
    ? (await prisma.utilityBill.delete({ where: { id: billId } }),
      NextResponse.json({ success: true }))
    : NextResponse.json({ error: "Not found" }, { status: 404 });
});
