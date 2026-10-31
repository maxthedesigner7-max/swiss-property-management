// Reconstructed from the production build (module 754700).
import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { ContractDocument } from "@/lib/pdf/ContractDocument";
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
    landlord: { name: company.legalName, address: company.address },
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
      // VAT is only part of the rent on standard-rated Swiss Properties leases.
      vatRate: u.unit.property.brand === VAT_BRAND && u.vatTreatment === "STANDARD" ? u.vatRate : 0,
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
