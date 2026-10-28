// Reconstructed from the production build (module 718529).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
async function c(e) {
  const t = await getActiveBrand();
  if (!t) {
    return false;
  }
  const a = await prisma.lateFee.findUnique({
    where: { id: e },
    select: {
      payment: {
        select: {
          lease: { select: { unit: { select: { property: { select: { brand: true } } } } } },
        },
      },
    },
  });
  return !!a && a.payment.lease.unit.property.brand === t;
}
const p = z.object({ waivedBy: z.string(), notes: z.string().optional().nullable() });
export const PATCH = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await e.json();
  const l = p.safeParse(o);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  if (!(await c(id))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const u = await prisma.lateFee.update({
    where: { id: id },
    data: { waivedAt: new Date(), waivedBy: l.data.waivedBy, notes: l.data.notes ?? null },
  });
  return NextResponse.json(u);
});
export const DELETE = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  return (await c(id))
    ? (await prisma.lateFee.delete({ where: { id: id } }), NextResponse.json({ success: true }))
    : NextResponse.json({ error: "Not found" }, { status: 404 });
});
