// Reconstructed from the production build (module 502921).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand, leaseInActiveBrand } from "@/lib/brand";
import { buildPlanSchedule } from "@/lib/payment-plan";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = z.object({
  leaseId: z.string().min(1),
  totalAmount: z.number().positive(),
  installments: z.number().int().min(1).max(60),
  startDate: z.string(),
  notes: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("leaseId") ?? undefined;
  const o = searchParams.get("status") ?? undefined;
  const l = await getActiveBrand();
  if (!l) {
    return NextResponse.json({ data: [] }, { headers: { "Cache-Control": "no-store" } });
  }
  const d = await prisma.paymentPlan.findMany({
    where: {
      lease: { unit: { property: { brand: l } } },
      ...(a ? { leaseId: a } : {}),
      ...(o ? { status: o } : {}),
    },
    include: { entries: { orderBy: { dueDate: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: d }, { headers: { "Cache-Control": "no-store" } });
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const a = h.safeParse(t);
  if (!a.success) {
    return NextResponse.json({ error: a.error.flatten() }, { status: 400 });
  }
  const { leaseId, totalAmount, installments, startDate, notes } = a.data;
  const v = new Date(startDate);
  if (Number.isNaN(v.getTime())) {
    return NextResponse.json({ error: "Invalid startDate" }, { status: 400 });
  }
  if (!(await leaseInActiveBrand(leaseId))) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const g = buildPlanSchedule(totalAmount, installments, v);
  const m = await prisma.paymentPlan.create({
    data: {
      leaseId: leaseId,
      totalAmount: totalAmount,
      installments: installments,
      startDate: v,
      notes: notes ?? null,
      entries: { create: g.map((e) => ({ dueDate: e.dueDate, amount: e.amount })) },
    },
    include: { entries: { orderBy: { dueDate: "asc" } } },
  });
  return NextResponse.json(m, { status: 201 });
});
export const dynamic = "force-dynamic";
