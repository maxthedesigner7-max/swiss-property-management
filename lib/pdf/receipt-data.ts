import type { Prisma } from "@prisma/client";
import QRCode from "qrcode";
import { amountInWordsAED } from "@/lib/amount-in-words";
import { getCompany } from "@/lib/company";
import { addMonthsUTC } from "@/lib/dates";
import { generateReceiptNumber } from "@/lib/receipt-number";

type PaymentForReceipt = Prisma.PaymentGetPayload<{
  include: { lease: { include: { tenant: true; unit: { include: { property: true } } } } };
}> & { taxInvoice?: { number: string } | null };

export const NOT_PAID_MESSAGE = "This payment hasn't been received in full yet, so there is no receipt for it.";

const METHOD_LABELS: Record<string, string> = {
  BANK_TRANSFER: "Bank transfer",
  CASH: "Cash",
  CARD: "Card",
  CHEQUE: "Cheque",
};

/** The rent period a bill covers: from its due date, for the lease's instalment length. */
export function billPeriod(dueDate: Date, installmentsPerYear: number | null | undefined) {
  const months = 12 / (installmentsPerYear || 12);
  const to = new Date(addMonthsUTC(dueDate, months).getTime() - 24 * 3600 * 1000);
  return { from: dueDate, to, months };
}

/**
 * The receipt fields for a paid payment, or null when it isn't PAID. A paid payment
 * that never got a receipt number (e.g. paid by card before the webhook assigned
 * them) gets one now. Used by the PDF and the on-screen receipt.
 */
export async function receiptDataFor(payment: PaymentForReceipt) {
  if (payment.status !== "PAID") {
    return null;
  }
  let { receiptNumber, receiptGeneratedAt } = payment;
  if (!receiptNumber || !receiptGeneratedAt) {
    try {
      ({ receiptNumber, receiptGeneratedAt } = await generateReceiptNumber(payment.id));
    } catch (error) {
      console.error("[receipts] Failed to generate receipt number for", payment.id, error);
    }
  }
  const { tenant, unit } = payment.lease;
  const property = unit.property;
  const amount = Number(payment.amount);
  const period = billPeriod(payment.dueDate, payment.lease.installmentsPerYear);
  const company = await getCompany();
  const tenantName = tenant.companyName || `${tenant.firstName} ${tenant.lastName}`;
  const qrText = [
    company.legalName,
    `Receipt ${receiptNumber ?? ""}`,
    `Received from ${tenantName}`,
    `Amount AED ${amount.toFixed(2)}`,
    `Paid ${payment.paidDate ? payment.paidDate.toISOString().slice(0, 10) : ""}`,
    `${property.name}, Unit ${unit.unitNumber}`,
  ].join("\n");
  const qrDataUrl = await QRCode.toDataURL(qrText, { margin: 0, width: 360, errorCorrectionLevel: "M" }).catch(() => null);
  return {
    id: payment.id,
    amount,
    // VAT as charged on the bill (amount = net + VAT); bills from before VAT have none.
    netAmount: Number(payment.netAmount ?? payment.amount),
    vatRate: payment.vatRate,
    vatAmount: Number(payment.vatAmount),
    amountInWords: amountInWordsAED(amount),
    taxInvoiceNumber: payment.taxInvoice?.number ?? null,
    paidDate: payment.paidDate?.toISOString() ?? null,
    dueDate: payment.dueDate.toISOString(),
    periodFrom: period.from.toISOString(),
    periodTo: period.to.toISOString(),
    periodMonths: period.months,
    status: payment.status,
    receiptNumber: receiptNumber,
    receiptGeneratedAt: receiptGeneratedAt?.toISOString() ?? null,
    method: payment.method,
    methodLabel: payment.method ? (METHOD_LABELS[payment.method] ?? payment.method) : null,
    notes: payment.notes,
    qrDataUrl,
    lease: {
      tenant: {
        firstName: tenant.firstName,
        lastName: tenant.lastName,
        companyName: tenant.companyName,
        trn: tenant.trn,
        email: tenant.email,
        phone: tenant.phone,
      },
      unit: {
        unitNumber: unit.unitNumber,
        floor: unit.floor ?? null,
        property: {
          name: property.name,
          street: property.street,
          city: property.city,
          emirate: property.emirate,
          zip: property.zip,
        },
      },
      startDate: payment.lease.startDate.toISOString(),
      rentAmount: Number(payment.lease.rentAmount),
      vatRate: payment.lease.vatRate,
    },
  };
}

export type ReceiptData = NonNullable<Awaited<ReturnType<typeof receiptDataFor>>>;
