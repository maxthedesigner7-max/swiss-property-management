import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { pdfResponseHeaders, taxInvoicePdf } from "@/lib/pdf/tax-document-data";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { ensureTaxInvoice } from "@/lib/tax-documents";

/** A tenant's tax invoice for one of their bills. */
export const GET = withErrorHandler(async (request, { params }) => {
  const portalSession = await getPortalSession();
  if (!portalSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { paymentId } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    select: { lease: { select: { tenantId: true } } },
  });
  if (!payment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (payment.lease.tenantId !== portalSession.tenantId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const invoice = await ensureTaxInvoice(paymentId);
  if (!invoice) {
    return NextResponse.json({ error: "There is no tax invoice for this bill." }, { status: 409 });
  }
  return new NextResponse(new Uint8Array(await taxInvoicePdf(invoice)), { headers: pdfResponseHeaders(invoice.number) });
});
export const runtime = "nodejs";
