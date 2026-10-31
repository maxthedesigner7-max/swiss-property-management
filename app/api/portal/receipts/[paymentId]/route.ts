import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import React from "react";
import { withErrorHandler } from "@/lib/api-handler";
import { ReceiptDocument } from "@/lib/pdf/ReceiptDocument";
import { NOT_PAID_MESSAGE, receiptDataFor } from "@/lib/pdf/receipt-data";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
export const GET = withErrorHandler(async (request, { params }) => {
  const portalSession = await getPortalSession();
  if (!portalSession) {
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
  if (!payment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (payment.lease.tenant.id !== portalSession.tenantId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
