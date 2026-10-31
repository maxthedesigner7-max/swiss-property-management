import { renderToBuffer } from "@react-pdf/renderer";
import type { TaxCreditNote, TaxInvoice } from "@prisma/client";
import React from "react";
import { getCompany } from "@/lib/company";
import { prisma } from "@/lib/prisma";
import { TaxDocument, type TaxDocumentData } from "@/lib/pdf/TaxDocument";

function invoiceData(invoice: TaxInvoice): Omit<TaxDocumentData, "kind" | "number" | "issuedAt"> {
  return {
    supplyDate: invoice.supplyDate.toISOString(),
    supplier: { name: invoice.supplierName, address: invoice.supplierAddress, trn: invoice.supplierTrn },
    recipient: { name: invoice.recipientName, address: invoice.recipientAddress, trn: invoice.recipientTrn },
    treatment: invoice.vatTreatment,
    line: {
      description: invoice.description,
      periodFrom: invoice.periodFrom?.toISOString() ?? null,
      periodTo: invoice.periodTo?.toISOString() ?? null,
      net: Number(invoice.netAmount),
      rate: invoice.vatRate,
      vat: Number(invoice.vatAmount),
      total: Number(invoice.totalAmount),
    },
  };
}

/** The PDF of an issued tax invoice (as issued; a PAID stamp once the bill is paid). */
export async function taxInvoicePdf(invoice: TaxInvoice) {
  const [payment, credits] = await Promise.all([
    invoice.paymentId
      ? prisma.payment.findUnique({
          where: { id: invoice.paymentId },
          select: { status: true, receiptNumber: true, paidDate: true },
        })
      : null,
    prisma.taxCreditNote.aggregate({ where: { invoiceId: invoice.id }, _sum: { totalAmount: true } }),
  ]);
  const data: TaxDocumentData = {
    kind: "INVOICE",
    number: invoice.number,
    issuedAt: invoice.issuedAt.toISOString(),
    ...invoiceData(invoice),
    paid:
      payment?.status === "PAID"
        ? { receiptNumber: payment.receiptNumber, paidDate: payment.paidDate?.toISOString() ?? null }
        : null,
    creditedSoFar: Number(credits._sum.totalAmount ?? 0),
  };
  return renderToBuffer(React.createElement(TaxDocument, { data, company: await getCompany() }) as never);
}

/** The PDF of a tax credit note. */
export async function creditNotePdf(note: TaxCreditNote & { invoice: TaxInvoice }) {
  const base = invoiceData(note.invoice);
  const data: TaxDocumentData = {
    kind: "CREDIT_NOTE",
    number: note.number,
    issuedAt: note.issuedAt.toISOString(),
    ...base,
    line: {
      ...base.line,
      net: Number(note.netAmount),
      vat: Number(note.vatAmount),
      total: Number(note.totalAmount),
    },
    original: {
      number: note.invoice.number,
      issuedAt: note.invoice.issuedAt.toISOString(),
      total: Number(note.invoice.totalAmount),
    },
    reason: note.reason,
  };
  return renderToBuffer(React.createElement(TaxDocument, { data, company: await getCompany() }) as never);
}

export function pdfResponseHeaders(filename: string) {
  return {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${filename}.pdf"`,
    "Cache-Control": "no-store",
  };
}
