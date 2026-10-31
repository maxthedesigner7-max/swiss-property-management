import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { ReceiptDocument } from "@/lib/pdf/ReceiptDocument";
import { NOT_PAID_MESSAGE, receiptDataFor } from "@/lib/pdf/receipt-data";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
export const GET = withErrorHandler(async (request, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { paymentId } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      lease: { include: { tenant: true, unit: { include: { property: true } } } },
      taxInvoice: { select: { number: true } },
    },
  });
  const brand = await getActiveBrand();
  if (!payment || (brand && payment.lease.unit.property.brand !== brand)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const receipt = await receiptDataFor(payment);
  if (!receipt) {
    return NextResponse.json({ error: NOT_PAID_MESSAGE }, { status: 409 });
  }
  const pdf = await renderToBuffer(React.createElement(ReceiptDocument, { payment: receipt, company: await getCompany() }) as never);
  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${receipt.receiptNumber ? `receipt-${receipt.receiptNumber}` : `receipt-${payment.id.slice(0, 8)}`}.pdf"`,
    },
  });
});
export const runtime = "nodejs";
