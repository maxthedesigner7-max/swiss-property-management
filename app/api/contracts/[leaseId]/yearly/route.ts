import { renderToBuffer } from "@react-pdf/renderer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import React from "react";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { getCompany } from "@/lib/company";
import { buildPaymentSchedule } from "@/lib/payment-schedule";
import { type ContractData, ContractDocument } from "@/lib/pdf/ContractDocument";
import { prisma } from "@/lib/prisma";
import { VAT_BRAND, suggestVatTreatment } from "@/lib/vat";

/** The annual tenancy contract PDF for a lease, on the company letterhead. */
export const GET = withErrorHandler(async function GET(request, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { leaseId } = await params;
  const lease = await prisma.lease.findUnique({
    where: { id: leaseId },
    include: {
      tenant: true,
      unit: { include: { property: true } },
      payments: { orderBy: { dueDate: "asc" } },
    },
  });
  if (!lease) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const brand = await getActiveBrand();
  if (brand && lease.unit.property.brand !== brand) {
    return NextResponse.json({ error: "Lease not found" }, { status: 404 });
  }
  const company = await getCompany();
  const { tenant, unit } = lease;
  const property = unit.property;
  // VAT is only part of the rent on standard-rated Swiss Properties leases.
  const vatRate = property.brand === VAT_BRAND && lease.vatTreatment === "STANDARD" ? lease.vatRate : 0;
  const installmentsPerYear = lease.installmentsPerYear || 12;
  // The schedule is the lease's own bills within its term; before any exist, the planned instalments.
  const end = lease.endDate ? lease.endDate.getTime() + 24 * 3600 * 1000 : Infinity;
  const bills = lease.payments.filter((bill) => bill.dueDate >= lease.startDate && bill.dueDate.getTime() < end);
  const schedule =
    bills.length > 0
      ? bills.map((bill) => ({
          dueDate: bill.dueDate.toISOString(),
          net: Number(bill.netAmount ?? bill.amount),
          vat: Number(bill.vatAmount),
          total: Number(bill.amount),
          status: bill.status,
        }))
      : buildPaymentSchedule(lease.id, lease.startDate, lease.endDate, Number(lease.rentAmount), {
          installmentsPerYear,
          openEndedSeed: installmentsPerYear,
        }).map((row) => {
          const vat = Math.round(row.amount * vatRate * 100) / 100;
          return { dueDate: row.dueDate.toISOString(), net: row.amount, vat, total: row.amount + vat, status: "PLANNED" };
        });
  const personName = `${tenant.firstName} ${tenant.lastName}`;
  const data: ContractData = {
    contractRef: `CTR-${lease.id.slice(0, 8).toUpperCase()}-Y`,
    generatedDate: new Date().toISOString(),
    tenant: {
      name: tenant.companyName || personName,
      companyName: tenant.companyName,
      contactName: personName,
      nationality: tenant.nationality,
      idNumber: tenant.emiratesId ?? tenant.nationalId,
      phone: tenant.phone,
      email: tenant.email,
      trn: tenant.trn,
    },
    unit: {
      unitNumber: unit.unitNumber,
      floor: unit.floor,
      type: unit.type,
      sizeSqm: unit.sizeSqm,
      usage:
        suggestVatTreatment(unit.type, property.type).treatment === "STANDARD" && property.type !== "HOTEL_APARTMENT"
          ? "Commercial"
          : "Residential",
      property: {
        name: property.name,
        street: property.street,
        city: property.city,
        emirate: property.emirate,
        country: property.country,
      },
    },
    lease: {
      startDate: lease.startDate.toISOString(),
      endDate: lease.endDate?.toISOString() ?? null,
      monthlyRent: Number(lease.rentAmount),
      installmentsPerYear,
      depositAmount: lease.depositAmount ? Number(lease.depositAmount) : null,
      vatRate,
    },
    schedule,
  };
  const pdf = await renderToBuffer(React.createElement(ContractDocument, { data, company }) as never);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="tenancy-contract-${data.contractRef}.pdf"`,
    },
  });
});
export const runtime = "nodejs";
