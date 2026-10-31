import type { Prisma } from "@prisma/client";
import { generateReceiptNumber } from "@/lib/receipt-number";

type PaymentForReceipt = Prisma.PaymentGetPayload<{
  include: { lease: { include: { tenant: true; unit: { include: { property: true } } } } };
}> & { taxInvoice?: { number: string } | null };

export const NOT_PAID_MESSAGE = "This payment hasn't been received in full yet, so there is no receipt for it.";

/**
 * The receipt fields for a paid payment, or null when it isn't PAID. A paid payment
 * that never got a receipt number (e.g. paid by card before the webhook assigned
 * them) gets one now.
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
  return {
    id: payment.id,
    amount: Number(payment.amount),
    // VAT as charged on the bill (amount = net + VAT); bills from before VAT have none.
    netAmount: Number(payment.netAmount ?? payment.amount),
    vatRate: payment.vatRate,
    vatAmount: Number(payment.vatAmount),
    taxInvoiceNumber: payment.taxInvoice?.number ?? null,
    paidDate: payment.paidDate?.toISOString() ?? null,
    dueDate: payment.dueDate.toISOString(),
    status: payment.status,
    receiptNumber: receiptNumber,
    receiptGeneratedAt: receiptGeneratedAt?.toISOString() ?? null,
    method: payment.method,
    notes: payment.notes,
    lease: {
      tenant: { firstName: tenant.firstName, lastName: tenant.lastName },
      unit: {
        unitNumber: unit.unitNumber,
        floor: unit.floor ?? null,
        property: {
          name: unit.property.name,
          street: unit.property.street,
          city: unit.property.city,
          emirate: unit.property.emirate,
          zip: unit.property.zip,
        },
      },
      startDate: payment.lease.startDate.toISOString(),
      rentAmount: Number(payment.lease.rentAmount),
      vatRate: payment.lease.vatRate,
    },
  };
}
