// Reconstructed from the production build (module 350935).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { balanceOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
const c = z.object({ paymentId: z.string(), percentage: z.number().positive() });
const p = {
  payment: {
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  },
};
export const POST = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await e.json();
  const a = c.safeParse(t);
  if (!a.success) {
    return NextResponse.json({ error: a.error.flatten() }, { status: 400 });
  }
  const { paymentId, percentage } = a.data;
  const d = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { lease: { select: { unit: { select: { property: { select: { brand: true } } } } } } },
  });
  if (!d) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }
  const h = await getActiveBrand();
  if (h && d.lease.unit.property.brand !== h) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }
  // Charged on what is still owed: a part-paid bill pays the fee on its remaining balance.
  const owed = balanceOf(d);
  if (owed <= 0) {
    return NextResponse.json({ error: "Nothing is owed on this payment" }, { status: 400 });
  }
  const R = Math.round(owed * percentage) / 100;
  const v = await prisma.lateFee.create({
    data: { paymentId: paymentId, percentage: percentage, amount: R },
    include: p,
  });
  return NextResponse.json(v, { status: 201 });
});
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("paymentId");
  const o = await getActiveBrand();
  if (!o) {
    return NextResponse.json([]);
  }
  const l = await prisma.lateFee.findMany({
    where: {
      payment: { lease: { unit: { property: { brand: o } } } },
      ...(a ? { paymentId: a } : {}),
    },
    include: p,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(l);
});
