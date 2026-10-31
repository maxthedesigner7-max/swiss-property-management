// Reconstructed from the production build (module 754700).
import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { ContractDocument } from "@/lib/pdf/ContractDocument";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = process.env.COMPANY_NAME ?? "Swiss Property Management LLC";
const y =
  process.env.COMPANY_ADDRESS ??
  "Al Ammar bin Yasir St, Al Rashidiya 1, Ajman, United Arab Emirates";
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { leaseId } = await params;
  const u = await prisma.lease.findUnique({
    where: { id: leaseId },
    include: { tenant: true, unit: { include: { property: true } } },
  });
  if (!u) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const m = await getActiveBrand();
  if (m && u.unit.property.brand !== m) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const f = {
    contractRef: `CTR-${u.id.slice(0, 8).toUpperCase()}-Y`,
    generatedDate: new Date().toISOString(),
    contractType: "yearly",
    tenant: {
      firstName: u.tenant.firstName,
      lastName: u.tenant.lastName,
      email: u.tenant.email,
      phone: u.tenant.phone,
      emiratesId: u.tenant.emiratesId ?? u.tenant.nationalId,
    },
    landlord: { name: p, address: y },
    unit: {
      unitNumber: u.unit.unitNumber,
      floor: u.unit.floor,
      type: u.unit.type,
      sizeSqm: u.unit.sizeSqm,
      property: {
        name: u.unit.property.name,
        street: u.unit.property.street,
        city: u.unit.property.city,
        emirate: u.unit.property.emirate,
        country: u.unit.property.country,
      },
    },
    lease: {
      id: u.id,
      startDate: u.startDate.toISOString(),
      endDate: u.endDate?.toISOString() ?? null,
      rentAmount: Number(u.rentAmount),
      depositAmount: u.depositAmount ? Number(u.depositAmount) : null,
      vatRate: u.vatRate,
      paymentDueDay: 1,
    },
  };
  const x = React.createElement(ContractDocument, { data: f });
  const g = await renderToBuffer(x);
  return new NextResponse(new Uint8Array(g), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="annual-contract-${f.contractRef}.pdf"`,
    },
  });
});
export const runtime = "nodejs";
