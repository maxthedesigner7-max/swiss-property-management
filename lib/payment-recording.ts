import type { PaymentMethod, PaymentStatus, Prisma } from "@prisma/client";
import { sendPaymentReceivedEmail } from "@/lib/email";
import { balanceOf, receivedOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { generateReceiptNumber } from "@/lib/receipt-number";
import { ensureTaxInvoice } from "@/lib/tax-documents";

/** The relations a receipt email (and the payment screens) need. */
export const paymentWithTenant = {
  lease: { include: { tenant: true, unit: { include: { property: true } } } },
} satisfies Prisma.PaymentInclude;

type PaymentWithTenant = Prisma.PaymentGetPayload<{ include: typeof paymentWithTenant }>;

/** Emails the tenant that a payment was received in full. Skipped without an email address; never throws. */
export async function emailPaymentReceived(payment: PaymentWithTenant) {
  const { tenant, unit } = payment.lease;
  if (!tenant.email) {
    return;
  }
  try {
    await sendPaymentReceivedEmail({
      tenantEmail: tenant.email,
      tenantName: `${tenant.firstName} ${tenant.lastName}`,
      amount: Number(payment.amount).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      unitNumber: unit.unitNumber,
      propertyName: unit.property.name,
      receiptNumber: payment.receiptNumber,
    });
  } catch {}
}

/** After a payment became PAID: gives it a receipt number and emails the tenant. Never throws. */
export async function finishPaidPayment(paymentId: string) {
  try {
    await generateReceiptNumber(paymentId);
  } catch (error) {
    // The payment stays PAID; "Generate receipt" on the payment page assigns the number later.
    console.error("[payments] Failed to generate receipt number for", paymentId, error);
  }
  const payment = await prisma.payment.findUnique({ where: { id: paymentId }, include: paymentWithTenant });
  if (payment) {
    await emailPaymentReceived(payment);
  }
}

export interface MoneyReceived {
  amount: number;
  paidDate: Date;
  method: PaymentMethod;
  /** Identifies this money (Stripe session, bank transaction); recording the same key twice changes nothing. */
  key: string;
  /** Who recorded it, for the audit log (e.g. "Stripe", "Bank reconciliation"). */
  source: string;
}

export interface MoneyRecorded {
  status: PaymentStatus;
  /** True when this key had already been recorded. */
  duplicate: boolean;
  becamePaid: boolean;
  /** Part of the money that exceeded what was owed (noted in the audit log, not stored). */
  excess: number;
}

const toFils = (amount: number) => Math.round(100 * amount);

/**
 * Records money received against a payment by Stripe or bank matching: adds it to
 * amountPaid and makes the payment PAID once nothing is owed (with a receipt number
 * and an email to the tenant), PARTIAL before that. Each receipt is written to the
 * audit log under its key. `alsoRun` runs in the same database transaction.
 * Returns null if the payment doesn't exist.
 */
export async function recordMoneyReceived(
  paymentId: string,
  money: MoneyReceived,
  alsoRun?: (tx: Prisma.TransactionClient) => Promise<unknown>,
): Promise<MoneyRecorded | null> {
  const outcome = await prisma.$transaction(async (tx) => {
    // Row lock: two deliveries of the same money wait for each other instead of both adding it.
    await tx.$queryRaw`SELECT id FROM "Payment" WHERE id = ${paymentId} FOR UPDATE`;
    const payment = await tx.payment.findUnique({ where: { id: paymentId } });
    if (!payment) {
      return null;
    }
    const alreadyRecorded = await tx.auditLog.findFirst({
      where: {
        action: "PAYMENT_RECEIVED",
        entity: "Payment",
        entityId: paymentId,
        details: { path: ["key"], equals: money.key },
      },
      select: { id: true },
    });
    if (alreadyRecorded) {
      return { status: payment.status, duplicate: true, becamePaid: false, excess: 0 };
    }
    const owedFils = toFils(balanceOf(payment));
    const appliedFils = Math.max(0, Math.min(owedFils, toFils(money.amount)));
    const status: PaymentStatus = appliedFils === 0 ? payment.status : appliedFils >= owedFils ? "PAID" : "PARTIAL";
    if (appliedFils > 0) {
      await tx.payment.update({
        where: { id: paymentId },
        data: {
          status,
          amountPaid: (toFils(receivedOf(payment)) + appliedFils) / 100,
          // Keep the date the first money arrived. Overwriting this on every
          // instalment moved earlier receipts into the month of the last one.
          paidDate: payment.paidDate ?? money.paidDate,
          method: money.method,
        },
      });
    }
    const excess = (toFils(money.amount) - appliedFils) / 100;
    await tx.auditLog.create({
      data: {
        action: "PAYMENT_RECEIVED",
        entity: "Payment",
        entityId: paymentId,
        userName: money.source,
        details: { key: money.key, amount: money.amount, applied: appliedFils / 100, excess },
      },
    });
    if (alsoRun) {
      await alsoRun(tx);
    }
    return { status, duplicate: false, becamePaid: payment.status !== "PAID" && status === "PAID", excess };
  });
  if (outcome?.becamePaid) {
    await finishPaidPayment(paymentId);
  }
  if (outcome && !outcome.duplicate) {
    // Money received is a date of supply: the tax invoice (if the bill needs one) is due now.
    try {
      await ensureTaxInvoice(paymentId);
    } catch (error) {
      console.error("[payments] tax invoice failed for", paymentId, error);
    }
  }
  return outcome;
}
