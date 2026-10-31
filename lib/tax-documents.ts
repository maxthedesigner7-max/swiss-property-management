import type { Prisma } from "@prisma/client";
import { addMonthsUTC } from "@/lib/dates";
import { getCompany } from "@/lib/company";
import { prisma } from "@/lib/prisma";
import { generateReceiptNumber } from "@/lib/receipt-number";
import { VAT_BRAND, uaeYearMonth } from "@/lib/vat";

/*
 * Tax invoices and tax credit notes (UAE VAT).
 * - A bill on a standard- or zero-rated lease gets a tax invoice once it is supplied:
 *   on its due date, or earlier when money is received (the date of supply for rent).
 *   UAE law wants it issued within 14 days of that date; the daily job issues them.
 * - Exempt (residential) rent needs no tax invoice; its receipt shows no VAT.
 * - Numbers are gap-free per year: INV-2026-00001, CN-2026-00001.
 */

export class TaxDocumentError extends Error {
  constructor(
    message: string,
    public status = 409,
  ) {
    super(message);
  }
}

const toFils = (amount: number) => Math.round(100 * amount);

/** Next number in a gap-free yearly series; call inside the transaction that creates the document. */
async function nextNumber(tx: Prisma.TransactionClient, prefix: "INV" | "CN", at: Date) {
  const { year } = uaeYearMonth(at);
  const key = `${prefix}-${year}`;
  const rows = await tx.$queryRaw<{ value: number }[]>`
    INSERT INTO "DocumentCounter" ("key", "value") VALUES (${key}, 1)
    ON CONFLICT ("key") DO UPDATE SET "value" = "DocumentCounter"."value" + 1
    RETURNING "value"`;
  return `${key}-${String(rows[0].value).padStart(5, "0")}`;
}

const invoiceInclude = {
  taxInvoice: true,
  lease: { include: { tenant: true, unit: { include: { property: true } } } },
} satisfies Prisma.PaymentInclude;

/**
 * Issues the tax invoice for a bill if it is due one now (taxable, supplied, VAT registered)
 * and has none yet. Returns the invoice (existing or new), or null when none is due.
 */
export async function ensureTaxInvoice(paymentId: string, now = new Date()) {
  const company = await getCompany();
  if (!company.vatRegistered || !company.trn) {
    return prisma.taxInvoice.findUnique({ where: { paymentId } });
  }
  return prisma.$transaction(async (tx) => {
    // Row lock: two requests for the same bill wait for each other instead of both issuing one.
    await tx.$queryRaw`SELECT id FROM "Payment" WHERE id = ${paymentId} FOR UPDATE`;
    const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: invoiceInclude });
    if (!payment) {
      return null;
    }
    if (payment.taxInvoice) {
      return payment.taxInvoice;
    }
    if (payment.vatTreatment !== "STANDARD" && payment.vatTreatment !== "ZERO_RATED") {
      return null;
    }
    if (payment.lease.unit.property.brand !== VAT_BRAND) {
      return null; // only Swiss Properties is VAT registered
    }
    const received = Number(payment.amountPaid) > 0 || payment.status === "PAID";
    if (payment.dueDate > now && !received) {
      return null;
    }
    let supplyDate = payment.paidDate && payment.paidDate < payment.dueDate ? payment.paidDate : payment.dueDate;
    if (company.vatEffectiveDate && supplyDate < company.vatEffectiveDate) {
      supplyDate = company.vatEffectiveDate;
    }
    if (supplyDate > now) {
      supplyDate = now;
    }
    const { tenant, unit } = payment.lease;
    const property = unit.property;
    const months = 12 / (payment.lease.installmentsPerYear || 12);
    const periodTo = new Date(addMonthsUTC(payment.dueDate, months).getTime() - 24 * 3600 * 1000);
    const net = Number(payment.netAmount ?? payment.amount);
    return tx.taxInvoice.create({
      data: {
        number: await nextNumber(tx, "INV", now),
        issuedAt: now,
        supplyDate,
        paymentId: payment.id,
        leaseId: payment.leaseId,
        brand: property.brand,
        emirate: property.emirate ?? null,
        supplierName: company.legalName,
        supplierAddress: company.address,
        supplierTrn: company.trn!,
        recipientName: tenant.companyName || `${tenant.firstName} ${tenant.lastName}`,
        recipientAddress:
          tenant.billingAddress ||
          [`Unit ${unit.unitNumber}`, property.name, property.street, property.emirate].filter(Boolean).join(", "),
        recipientTrn: tenant.trn || null,
        description: `${months === 1 ? "Monthly" : months === 12 ? "Annual" : `${months}-month`} rent — ${property.name}, Unit ${unit.unitNumber}`,
        periodFrom: payment.dueDate,
        periodTo,
        vatTreatment: payment.vatTreatment,
        netAmount: net,
        vatRate: payment.vatRate,
        vatAmount: Number(payment.vatAmount),
        totalAmount: Number(payment.amount),
      },
    });
  });
}

/** Issues every tax invoice that is due by `now` (daily job, and before VAT returns are read). */
export async function issueDueTaxInvoices(now = new Date()) {
  const company = await getCompany();
  if (!company.vatRegistered || !company.trn) {
    return { issued: 0, failed: 0 };
  }
  const bills = await prisma.payment.findMany({
    where: {
      vatTreatment: { in: ["STANDARD", "ZERO_RATED"] },
      taxInvoice: { is: null },
      lease: { unit: { property: { brand: VAT_BRAND } } },
      OR: [{ dueDate: { lte: now } }, { status: { in: ["PAID", "PARTIAL"] } }],
    },
    select: { id: true },
    orderBy: [{ dueDate: "asc" }, { id: "asc" }],
    take: 2000,
  });
  let issued = 0;
  let failed = 0;
  for (const bill of bills) {
    try {
      if (await ensureTaxInvoice(bill.id, now)) {
        issued++;
      }
    } catch (error) {
      failed++;
      console.error("[tax-invoice] failed for", bill.id, error);
    }
  }
  return { issued, failed };
}

/** Money already credited against an invoice. */
export async function creditedOn(db: Prisma.TransactionClient | typeof prisma, invoiceId: string) {
  const sums = await db.taxCreditNote.aggregate({
    where: { invoiceId },
    _sum: { netAmount: true, vatAmount: true, totalAmount: true },
  });
  return {
    net: Number(sums._sum.netAmount ?? 0),
    vat: Number(sums._sum.vatAmount ?? 0),
    total: Number(sums._sum.totalAmount ?? 0),
  };
}

/**
 * Issues a tax credit note reducing (or cancelling) a bill's tax invoice by `netAmount`
 * before VAT, and lowers the bill to match. A bill credited in full with nothing received
 * is removed (its invoice and the credit note stay). Throws TaxDocumentError.
 */
export async function issueCreditNote(
  paymentId: string,
  input: { netAmount: number; reason: string; userName?: string | null },
) {
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Payment" WHERE id = ${paymentId} FOR UPDATE`;
    const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: { taxInvoice: true } });
    if (!payment) {
      throw new TaxDocumentError("Bill not found", 404);
    }
    const invoice = payment.taxInvoice;
    if (!invoice) {
      throw new TaxDocumentError(
        "This bill has no tax invoice, so there is nothing to credit — edit or delete the bill instead.",
      );
    }
    const net = Number(payment.netAmount ?? payment.amount);
    const creditNetFils = toFils(input.netAmount);
    if (creditNetFils <= 0) {
      throw new TaxDocumentError("Enter the amount to credit (before VAT).", 400);
    }
    if (creditNetFils > toFils(net)) {
      throw new TaxDocumentError(`You can credit at most AED ${net.toFixed(2)} (before VAT) on this bill.`, 400);
    }
    const newNet = (toFils(net) - creditNetFils) / 100;
    const newVat = Math.round(newNet * payment.vatRate * 100) / 100;
    const newTotal = (toFils(newNet) + toFils(newVat)) / 100;
    const received = Number(payment.amountPaid);
    if (toFils(newTotal) < toFils(received)) {
      throw new TaxDocumentError(
        `AED ${received.toFixed(2)} has already been received on this bill — the bill can't go below that. Refund the tenant first (set the payment back to unpaid), then issue the credit note.`,
      );
    }
    const creditVat = (toFils(Number(payment.vatAmount)) - toFils(newVat)) / 100;
    const creditTotal = (toFils(Number(payment.amount)) - toFils(newTotal)) / 100;
    const now = new Date();
    const note = await tx.taxCreditNote.create({
      data: {
        number: await nextNumber(tx, "CN", now),
        issuedAt: now,
        invoiceId: invoice.id,
        reason: input.reason,
        netAmount: input.netAmount,
        vatAmount: creditVat,
        totalAmount: creditTotal,
        createdBy: input.userName ?? null,
      },
    });
    let billRemoved = false;
    let becamePaid = false;
    if (newTotal === 0 && received === 0) {
      await tx.payment.delete({ where: { id: payment.id } });
      billRemoved = true;
    } else {
      becamePaid = received > 0 && toFils(received) === toFils(newTotal) && payment.status !== "PAID";
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          netAmount: newNet,
          vatAmount: newVat,
          amount: newTotal,
          ...(becamePaid ? { status: "PAID", amountPaid: newTotal } : {}),
        },
      });
    }
    return { note, billRemoved, becamePaid };
  });
  if (result.becamePaid) {
    try {
      await generateReceiptNumber(paymentId);
    } catch (error) {
      console.error("[credit-note] receipt number failed for", paymentId, error);
    }
  }
  return result;
}
