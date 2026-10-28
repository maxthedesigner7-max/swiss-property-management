// Reconstructed from the production build (module 957715).
import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import React from "react";
import { withErrorHandler } from "@/lib/api-handler";
import { ReceiptDocument } from "@/lib/pdf/ReceiptDocument";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e, { params }) => {
  const r = await getPortalSession();
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { paymentId } = await params;
  const c = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
  });
  if (!c) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (c.lease.tenant.id !== r.tenantId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const p = {
    id: c.id,
    amount: Number(c.amount),
    paidDate: c.paidDate?.toISOString() ?? null,
    dueDate: c.dueDate.toISOString(),
    status: c.status,
    receiptNumber: c.receiptNumber,
    receiptGeneratedAt: c.receiptGeneratedAt?.toISOString() ?? null,
    method: c.method,
    notes: c.notes,
    lease: {
      tenant: { firstName: c.lease.tenant.firstName, lastName: c.lease.tenant.lastName },
      unit: {
        unitNumber: c.lease.unit.unitNumber,
        floor: c.lease.unit.floor ?? null,
        property: {
          name: c.lease.unit.property.name,
          street: c.lease.unit.property.street,
          city: c.lease.unit.property.city,
          emirate: c.lease.unit.property.emirate,
          zip: c.lease.unit.property.zip,
        },
      },
      startDate: c.lease.startDate.toISOString(),
      rentAmount: Number(c.lease.rentAmount),
      vatRate: c.lease.vatRate,
    },
  };
  const u = React.createElement(ReceiptDocument, { payment: p });
  const x = await renderToBuffer(u);
  return new NextResponse(new Uint8Array(x), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${c.receiptNumber ? `receipt-${c.receiptNumber}` : `invoice-${c.id.slice(0, 8)}`}.pdf"`,
    },
  });
});
export const runtime = "nodejs";
