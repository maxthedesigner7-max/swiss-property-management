// Reconstructed from the production build (module 106573).
import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { TasdeeqDocument } from "@/lib/pdf/TasdeeqDocument";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = process.env.COMPANY_NAME ?? "Swiss Property Management LLC";
const x =
  process.env.COMPANY_ADDRESS ??
  "Al Ammar bin Yasir St, Al Rashidiya 1, Ajman, United Arab Emirates";
export const GET = withErrorHandler(async function GET(e, { params }) {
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
    landlord: { name: h, address: x },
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
      vatRate: u.vatRate,
    },
  };
  const g = React.createElement(TasdeeqDocument, { data: m });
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
