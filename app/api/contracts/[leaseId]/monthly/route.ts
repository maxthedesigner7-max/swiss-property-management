// Reconstructed from the production build (module 271753).
import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { HostingContractDocument } from "@/lib/pdf/HostingContractDocument";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
import { withErrorHandler } from "@/lib/api-handler";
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
  const h = await getActiveBrand();
  if (h && u.unit.property.brand !== h) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const y = e.nextUrl.searchParams;
  const m = {
    contractRef: `CTR-${u.id.slice(0, 8).toUpperCase()}`,
    contractDate: new Date().toISOString(),
    hostingPeriodStart: u.startDate.toISOString(),
    hostingPeriodEnd: u.endDate?.toISOString() ?? null,
    propertyName: u.unit.property.name,
    unitNumber: u.unit.unitNumber,
    host: {
      fullName: y.get("hostFullName") ?? "",
      nationality: y.get("hostNationality") ?? "",
      emiratesId: y.get("hostEmiratesId") ?? "",
    },
    guest: {
      fullName: `${u.tenant.firstName} ${u.tenant.lastName}`,
      nationality: u.tenant.nationality ?? "",
      passportOrEid: u.tenant.emiratesId ?? u.tenant.nationalId ?? "",
    },
    rentAmount: Number(u.rentAmount),
    depositAmount: u.depositAmount ? Number(u.depositAmount) : null,
  };
  const x = React.createElement(HostingContractDocument, { data: m, company: await getCompany() }) as never;
  const f = await renderToBuffer(x);
  return new NextResponse(new Uint8Array(f), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="hosting-contract-${m.contractRef}.pdf"`,
    },
  });
});
export const runtime = "nodejs";
