import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { emailPaymentReceived, paymentWithTenant } from "@/lib/payment-recording";
import { PaymentAmountError, resolvePaymentChange } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { generateReceiptNumber } from "@/lib/receipt-number";
import { withErrorHandler } from "@/lib/api-handler";
const updateSchema = z.object({
  amount: z.number().positive().optional(),
  amountPaid: z.number().min(0).optional().nullable(),
  dueDate: z.string().optional(),
  paidDate: z.string().optional().nullable(),
  status: z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]).optional(),
  method: z.enum(["BANK_TRANSFER", "CASH", "CARD", "CHEQUE"]).optional().nullable(),
  notes: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(request, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id: id },
    include: {
      lease: { include: { tenant: true, unit: { include: { property: true } } } },
      documents: true,
    },
  });
  if (!payment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const brand = await getActiveBrand();
  return brand && payment.lease.unit.property.brand !== brand
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(payment);
});
export const PATCH = withErrorHandler(async function PATCH(request, { params }) {
  let body;
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { dueDate, paidDate, ...fields } = parsed.data;
  const current = await prisma.payment.findUnique({
    where: { id: id },
    select: {
      amount: true,
      amountPaid: true,
      status: true,
      paidDate: true,
      lease: { select: { unit: { select: { property: { select: { brand: true } } } } } },
    },
  });
  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const brand = await getActiveBrand();
  if (brand && current.lease.unit.property.brand !== brand) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  let resolved;
  try {
    resolved = resolvePaymentChange(
      {
        amount: Number(current.amount),
        amountPaid: Number(current.amountPaid),
        status: current.status,
        paidDate: current.paidDate,
      },
      {
        amount: fields.amount,
        amountPaid: fields.amountPaid,
        status: fields.status,
        paidDate: paidDate === undefined ? undefined : paidDate ? new Date(paidDate) : null,
      },
    );
  } catch (error) {
    if (error instanceof PaymentAmountError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
  // Also covers "Generate receipt" on a payment that was marked paid without a number.
  if (resolved.status === "PAID") {
    try {
      await generateReceiptNumber(id);
    } catch (error) {
      console.error("[payments] Failed to generate receipt number:", error);
      return NextResponse.json(
        {
          error:
            "Couldn't generate a receipt number due to a conflict — please try marking this payment as paid again.",
        },
        { status: 409 },
      );
    }
  }
  const updated = await prisma.payment.update({
    where: { id: id },
    data: {
      ...fields,
      amountPaid: resolved.amountPaid,
      paidDate: resolved.paidDate,
      ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
    },
    include: paymentWithTenant,
  });
  const wasReceived = current.status === "PAID" || current.status === "PARTIAL";
  const isReceived = resolved.status === "PAID" || resolved.status === "PARTIAL";
  if (resolved.status === "PAID" && current.status !== "PAID") {
    await logAudit("UPDATE", "Payment", id, session.user.id, session.user.name, { status: "PAID" });
    await emailPaymentReceived(updated);
  } else if (wasReceived && !isReceived) {
    await logAudit("UPDATE", "Payment", id, session.user.id, session.user.name, {
      status: resolved.status,
      previousStatus: current.status,
      previousAmountPaid: Number(current.amountPaid),
      previousPaidDate: current.paidDate,
    });
  }
  return NextResponse.json(updated);
});
export const DELETE = withErrorHandler(async function DELETE(request, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id: id },
    select: { lease: { select: { unit: { select: { property: { select: { brand: true } } } } } } },
  });
  if (!payment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const brand = await getActiveBrand();
  if (brand && payment.lease.unit.property.brand !== brand) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.payment.delete({ where: { id: id } });
  return NextResponse.json({ success: true });
});
