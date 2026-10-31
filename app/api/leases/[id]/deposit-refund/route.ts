// Reconstructed from the production build (module 550543).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { leaseInActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = z.object({
  status: z.enum(["FULL", "PARTIAL", "WITHHELD"]),
  refundAmount: z.number().min(0),
  notes: z.string().max(2e3).optional().nullable(),
});
export const POST = withErrorHandler(async function POST(e, { params }) {
  let a;
  const o = await getServerSession(authOptions);
  if (!o) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const h = p.safeParse(a);
  if (!h.success) {
    return NextResponse.json({ error: h.error.flatten() }, { status: 400 });
  }
  if (!(await leaseInActiveBrand(id))) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const R = await prisma.lease.findUnique({
    where: { id: id },
    select: { depositAmount: true, depositPaid: true, status: true },
  });
  if (!R) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  if (!R.depositAmount || !R.depositPaid) {
    return NextResponse.json(
      { error: "This lease has no paid deposit on file to refund." },
      { status: 400 },
    );
  }
  if (R.status === "ACTIVE") {
    return NextResponse.json(
      { error: "End the lease before processing a deposit refund." },
      { status: 400 },
    );
  }
  if (await prisma.depositRefund.findUnique({ where: { leaseId: id } })) {
    return NextResponse.json(
      { error: "A deposit refund has already been recorded for this lease." },
      { status: 409 },
    );
  }
  const { status, refundAmount, notes } = h.data;
  const m = Number(R.depositAmount);
  if (refundAmount > m) {
    return NextResponse.json(
      { error: "Refund amount cannot exceed the deposit amount." },
      { status: 400 },
    );
  }
  const E = new Date();
  const g = await prisma.depositRefund.create({
    data: {
      leaseId: id,
      depositAmount: R.depositAmount,
      refundAmount: refundAmount,
      deductions: m - refundAmount,
      deductionReasons: notes || null,
      status: status,
      dueDate: E,
      processedDate: E,
      notes: notes || null,
    },
  });
  await logAudit("PROCESS_REFUND", "DepositRefund", g.id, o.user?.id, o.user?.name ?? undefined, {
    leaseId: id,
    status: status,
    refundAmount: refundAmount,
  });
  return NextResponse.json(g, { status: 201 });
});
