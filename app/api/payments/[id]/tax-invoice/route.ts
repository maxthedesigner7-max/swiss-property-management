import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { getCompany } from "@/lib/company";
import { pdfResponseHeaders, taxInvoicePdf } from "@/lib/pdf/tax-document-data";
import { prisma } from "@/lib/prisma";
import { ensureTaxInvoice } from "@/lib/tax-documents";

/** The bill's tax invoice PDF; issues it first if it is due (bill due or money received). */
export const GET = withErrorHandler(async (request, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id },
    select: { vatTreatment: true, dueDate: true, lease: { select: { unit: { select: { property: { select: { brand: true } } } } } } },
  });
  const brand = await getActiveBrand();
  if (!payment || (brand && payment.lease.unit.property.brand !== brand)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const invoice = await ensureTaxInvoice(id);
  if (!invoice) {
    const company = await getCompany();
    const reason = !company.vatRegistered
      ? "VAT is not switched on yet (Account > Company), so no tax invoices are issued."
      : payment.vatTreatment === "EXEMPT"
        ? "This bill is exempt from VAT (residential rent), so it has no tax invoice — the receipt is the document."
        : payment.vatTreatment == null
          ? "This bill is dated before the VAT registration, so it has no tax invoice."
          : "The tax invoice is issued on the due date or when money is received.";
    return NextResponse.json({ error: reason }, { status: 409 });
  }
  return new NextResponse(new Uint8Array(await taxInvoicePdf(invoice)), { headers: pdfResponseHeaders(invoice.number) });
});
export const runtime = "nodejs";
