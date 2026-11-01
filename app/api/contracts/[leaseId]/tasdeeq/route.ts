// Reconstructed from the production build (module 106573).
import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { TasdeeqDocument } from "@/lib/pdf/TasdeeqDocument";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
import { VAT_BRAND } from "@/lib/vat";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET(e, { params }) {
  const company = await getCompany();
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { leaseId } = await params;
  const u = await prisma.lease.findUnique({
    where: { id: leaseId },
    include: { tenant: true, unit: { include: { property: true } }, ejariRegistration: true },
  });
  if (!u) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const y = await getActiveBrand();
  if (y && u.unit.property.brand !== y) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const f = u.ejariRegistration;
  const m = {
    generatedDate: new Date().toISOString(),
    ejariNumber: f?.ejariNumber ?? null,
    tawtheeqNumber: f?.tawtheeqNumber ?? null,
    type: f?.type ?? "RESIDENTIAL",
    status: f?.status ?? "DRAFT",
    registeredDate: f?.registeredDate?.toISOString() ?? null,
    expiryDate: f?.expiryDate?.toISOString() ?? null,
    documentUrl: f?.documentUrl ?? null,
    tenant: {
      firstName: u.tenant.firstName,
      lastName: u.tenant.lastName,
      emiratesId: u.tenant.emiratesId ?? u.tenant.nationalId,
      phone: u.tenant.phone,
      email: u.tenant.email,
    },
    landlord: { name: company.legalName, address: company.address },
    unit: {
      unitNumber: u.unit.unitNumber,
      floor: u.unit.floor,
      type: u.unit.type,
      property: {
        name: u.unit.property.name,
        street: u.unit.property.street,
        city: u.unit.property.city,
        emirate: u.unit.property.emirate,
        country: u.unit.property.country,
      },
    },
    lease: {
      startDate: u.startDate.toISOString(),
      endDate: u.endDate?.toISOString() ?? null,
      rentAmount: Number(u.rentAmount),
      // VAT is only part of the rent on standard-rated Swiss Properties leases.
      vatRate: u.unit.property.brand === VAT_BRAND && u.vatTreatment === "STANDARD" ? u.vatRate : 0,
    },
  };
  const g = React.createElement(TasdeeqDocument, { data: m }) as never;
  const T = await renderToBuffer(g);
  const w = f?.ejariNumber
    ? `tasdeeq-${f.ejariNumber}.pdf`
    : f?.tawtheeqNumber
      ? `tawtheeq-${f.tawtheeqNumber}.pdf`
      : `tasdeeq-${u.id.slice(0, 8)}.pdf`;
  return new NextResponse(new Uint8Array(T), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${w}"`,
    },
  });
});
export const runtime = "nodejs";
