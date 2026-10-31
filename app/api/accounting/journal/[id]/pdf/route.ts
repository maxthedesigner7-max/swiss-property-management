// Reconstructed from the production build (module 418835).
import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { InvoiceDocument } from "@/lib/pdf/InvoiceDocument";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
export const GET = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const c = await prisma.journalEntry.findUnique({
    where: { id: id },
    include: { property: { select: { name: true } } },
  });
  if (!c) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const p = await getActiveBrand();
  if (p && c.brand !== p) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!c.invoiceNumber) {
    return NextResponse.json(
      { error: "No invoice has been generated for this entry yet" },
      { status: 400 },
    );
  }
  const h = {
    id: c.id,
    invoiceNumber: c.invoiceNumber,
    brand: c.brand,
    type: c.type,
    category: c.category,
    description: c.description,
    amount: Number(c.amount),
    vatAmount: c.vatAmount != null ? Number(c.vatAmount) : null,
    vendor: c.vendor,
    billedToName: c.billedToName,
    reference: c.reference,
    notes: c.notes,
    date: c.date.toISOString(),
    property: c.property,
  };
  const m = React.createElement(InvoiceDocument, { entry: h, company: await getCompany() }) as never;
  const x = await renderToBuffer(m);
  return new NextResponse(new Uint8Array(x), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${c.invoiceNumber}.pdf"`,
    },
  });
});
export const runtime = "nodejs";
