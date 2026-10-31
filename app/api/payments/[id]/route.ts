import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { emailPaymentReceived, paymentWithTenant } from "@/lib/payment-recording";
import { PaymentAmountError, resolvePaymentChange } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
import { ensureTaxInvoice } from "@/lib/tax-documents";
import { netOf, vatInTotal, vatOnNet } from "@/lib/vat";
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
      taxInvoice: { include: { creditNotes: { orderBy: { issuedAt: "asc" } } } },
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
      netAmount: true,
      amountPaid: true,
      status: true,
      paidDate: true,
      dueDate: true,
      taxInvoice: { select: { number: true } },
      lease: { select: { vatTreatment: true, vatRate: true, unit: { select: { property: { select: { brand: true } } } } } },
    },
  });
  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const brand = await getActiveBrand();
  if (brand && current.lease.unit.property.brand !== brand) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  // An issued tax invoice is final: amounts change only through a credit note.
  if (
    current.taxInvoice &&
    fields.amount !== undefined &&
    Math.round(100 * fields.amount) !== Math.round(100 * Number(current.amount))
  ) {
    return NextResponse.json(
      {
        error: `Tax invoice ${current.taxInvoice.number} has been issued for this bill, so its amount can't be edited. Issue a credit note to reduce it, or add a separate bill for an extra charge.`,
        code: "TAX_INVOICE_ISSUED",
      },
      { status: 409 },
    );
  }
  // VAT split: a new total is split by the lease's VAT; a new due date re-prices the net amount
  // (it may now fall on or after the VAT registration date).
  // (An unchanged total is not re-split, so the stored net never drifts by a fils.)
  const amountChanged =
    fields.amount !== undefined && Math.round(100 * fields.amount) !== Math.round(100 * Number(current.amount));
  const dueDateChanged = Boolean(dueDate) && new Date(dueDate!).getTime() !== current.dueDate.getTime();
  let vatFields = {};
  if (!current.taxInvoice && (amountChanged || dueDateChanged)) {
    const company = await getCompany();
    const newDueDate = dueDate ? new Date(dueDate) : current.dueDate;
    const leaseVat = { ...current.lease, brand: current.lease.unit.property.brand };
    const split = amountChanged
      ? vatInTotal(fields.amount!, newDueDate, leaseVat, company)
      : vatOnNet(netOf(current), newDueDate, leaseVat, company);
    vatFields = split;
    fields.amount = split.amount;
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
      ...vatFields,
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
  try {
    await ensureTaxInvoice(id);
  } catch (error) {
    console.error("[payments] tax invoice failed for", id, error);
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
    select: {
      taxInvoice: { select: { number: true } },
      lease: { select: { unit: { select: { property: { select: { brand: true } } } } } },
    },
  });
  if (!payment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const brand = await getActiveBrand();
  if (brand && payment.lease.unit.property.brand !== brand) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (payment.taxInvoice) {
    return NextResponse.json(
      {
        error: `Tax invoice ${payment.taxInvoice.number} has been issued for this bill, so it can't be deleted. Cancel it with a credit note instead.`,
        code: "TAX_INVOICE_ISSUED",
      },
      { status: 409 },
    );
  }
  await prisma.payment.delete({ where: { id: id } });
  return NextResponse.json({ success: true });
});
