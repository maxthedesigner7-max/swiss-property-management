import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { PaymentAmountError, resolvePaymentChange } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { generateReceiptNumber } from "@/lib/receipt-number";
import { ensureTaxInvoice } from "@/lib/tax-documents";
import { withErrorHandler } from "@/lib/api-handler";
const bulkSchema = z.object({
  ids: z.array(z.string()).min(1).max(200),
  status: z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]),
  paidDate: z.string().optional().nullable(),
  method: z.enum(["BANK_TRANSFER", "CASH", "CARD", "CHEQUE"]).optional().nullable(),
});
/**
 * Sets one status on many payments, each through the same rules as a single
 * update (paid → full amount, paid date and receipt number; pending/overdue →
 * nothing received). Payments already in that status are left as they are, so a
 * paid payment keeps its paid date.
 */
export const POST = withErrorHandler(async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { ids, status, paidDate, method } = parsed.data;
  if (status === "PARTIAL") {
    return NextResponse.json(
      {
        error:
          "Partial payments must be recorded individually, so the amount received can be entered.",
      },
      { status: 400 },
    );
  }
  const brand = await getActiveBrand();
  const payments = await prisma.payment.findMany({
    where: { id: { in: ids }, ...(brand ? { lease: { unit: { property: { brand: brand } } } } : {}) },
    select: { id: true, amount: true, amountPaid: true, status: true, paidDate: true },
  });
  const now = new Date();
  let updated = 0;
  let unchanged = 0;
  let receiptsIssued = 0;
  const skippedIds: string[] = [];
  for (const payment of payments) {
    if (payment.status === status) {
      unchanged++;
      continue;
    }
    let resolved;
    try {
      resolved = resolvePaymentChange(
        {
          amount: Number(payment.amount),
          amountPaid: Number(payment.amountPaid),
          status: payment.status,
          paidDate: payment.paidDate,
        },
        { status: status, paidDate: paidDate ? new Date(paidDate) : undefined },
        now,
      );
    } catch (error) {
      if (!(error instanceof PaymentAmountError)) {
        throw error;
      }
      skippedIds.push(payment.id);
      continue;
    }
    if (status === "PAID") {
      try {
        const hadNumber = await prisma.payment.count({ where: { id: payment.id, receiptNumber: { not: null } } });
        await generateReceiptNumber(payment.id);
        receiptsIssued += hadNumber ? 0 : 1;
      } catch (error) {
        console.error("[payments/bulk-update] receipt number failed for", payment.id, error);
        skippedIds.push(payment.id);
        continue;
      }
    }
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: resolved.status,
        amountPaid: resolved.amountPaid,
        paidDate: resolved.paidDate,
        ...(method ? { method: method } : {}),
      },
    });
    if (status === "PAID") {
      try {
        await ensureTaxInvoice(payment.id);
      } catch (error) {
        console.error("[payments/bulk-update] tax invoice failed for", payment.id, error);
      }
    }
    updated++;
  }
  try {
    await logAudit("BULK_UPDATE", "Payment", ids.join(","), session.user?.id, session.user?.name ?? undefined, {
      count: updated,
      status: status,
      receiptsIssued: receiptsIssued,
      unchanged: unchanged,
      skipped: skippedIds.length,
    });
  } catch (error) {
    console.error("[audit] Failed to log Payment BULK_UPDATE:", error);
  }
  return NextResponse.json({
    updated: updated,
    unchanged: unchanged,
    receiptsIssued: receiptsIssued,
    ...(skippedIds.length ? { skipped: skippedIds.length, skippedIds: skippedIds } : {}),
  });
});
