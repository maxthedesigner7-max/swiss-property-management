import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { getCompany } from "@/lib/company";
import { contractContentFor, fileSafe, loadLeaseForContract } from "@/lib/contracts/content";
import { ContractDocument } from "@/lib/pdf/ContractDocument";

/**
 * The annual tenancy contract PDF for a lease, on the company letterhead: as edited on the
 * Contracts page, or built from the lease when it hasn't been edited.
 */
export const GET = withErrorHandler(async function GET(request: Request, { params }: { params: Promise<{ leaseId: string }> }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { leaseId } = await params;
  const lease = await loadLeaseForContract(leaseId);
  if (!lease) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const brand = await getActiveBrand();
  if (brand && lease.unit.property.brand !== brand) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const [{ content }, company] = await Promise.all([contractContentFor(lease, "tenancy"), getCompany()]);
  const pdf = await renderToBuffer(React.createElement(ContractDocument, { content, company }) as never);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="tenancy-contract-${fileSafe(content.contractRef)}.pdf"`,
    },
  });
});
export const runtime = "nodejs";
