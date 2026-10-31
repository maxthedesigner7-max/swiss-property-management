import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { getCompany } from "@/lib/company";
import { issueDueTaxInvoices } from "@/lib/tax-documents";
import { vatInTotal } from "@/lib/vat";
const importStatuses = ["PENDING", "PAID", "OVERDUE"];
const importMethods = ["BANK_TRANSFER", "CASH", "CARD", "CHEQUE"];
/**
 * Imports payment rows (leaseId, amount, dueDate, status, optional method, notes,
 * paidDate). PAID rows count as received in full on their paidDate, or on the due
 * date when the file has none. Rows for a lease and due date that already has a
 * bill are skipped. Returns the number imported and one message per rejected row.
 */
export const POST = withErrorHandler(async (request) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const rows = await request.json();
  if (!Array.isArray(rows)) {
    return NextResponse.json({ error: "Body must be an array" }, { status: 400 });
  }
  const brand = await getActiveBrand();
  const leaseIds = [...new Set(rows.map((row) => row.leaseId).filter(Boolean))];
  const leases = await prisma.lease.findMany({
    where: { id: { in: leaseIds }, ...(brand ? { unit: { property: { brand: brand } } } : {}) },
    select: { id: true, vatTreatment: true, vatRate: true, unit: { select: { property: { select: { brand: true } } } } },
  });
  const knownLeaseIds = new Set(leases.map((lease) => lease.id));
  const leaseById = new Map(leases.map((lease) => [lease.id, { ...lease, brand: lease.unit.property.brand }]));
  const company = await getCompany();
  const errors = [];
  const valid = [];
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    const label = `Row ${index + 1}`;
    if (!row.leaseId || typeof row.leaseId != "string" || row.leaseId.trim() === "") {
      errors.push(`${label}: leaseId is required`);
      continue;
    }
    if (!knownLeaseIds.has(row.leaseId.trim())) {
      errors.push(`${label}: lease "${row.leaseId}" not found`);
      continue;
    }
    const amount = Number(row.amount);
    if (isNaN(amount) || amount <= 0) {
      errors.push(`${label}: amount must be a positive number`);
      continue;
    }
    const dueDate = new Date(row.dueDate);
    if (isNaN(dueDate.getTime())) {
      errors.push(`${label}: dueDate "${row.dueDate}" is not a valid date`);
      continue;
    }
    if (!importStatuses.includes(row.status)) {
      errors.push(`${label}: status must be one of ${importStatuses.join(", ")}`);
      continue;
    }
    let method = null;
    if (row.method && row.method.trim() !== "") {
      if (!importMethods.includes(row.method.trim())) {
        errors.push(`${label}: method must be one of ${importMethods.join(", ")} or empty`);
        continue;
      }
      method = row.method.trim();
    }
    let paidDate = null;
    if (row.status === "PAID") {
      paidDate = row.paidDate ? new Date(row.paidDate) : dueDate;
      if (isNaN(paidDate.getTime())) {
        errors.push(`${label}: paidDate "${row.paidDate}" is not a valid date`);
        continue;
      }
    }
    // Amounts in the file are totals; on a VAT-able bill they include VAT.
    const vat = vatInTotal(amount, dueDate, leaseById.get(row.leaseId.trim())!, company);
    valid.push({
      leaseId: row.leaseId.trim(),
      ...vat,
      amountPaid: row.status === "PAID" ? vat.amount : 0,
      dueDate: dueDate,
      paidDate: paidDate,
      status: row.status,
      method: method,
      notes: row.notes && row.notes.trim() !== "" ? row.notes.trim() : null,
    });
  }
  let imported = 0;
  if (valid.length > 0) {
    imported = (await prisma.payment.createMany({ data: valid, skipDuplicates: true })).count;
  }
  if (imported > 0) {
    await issueDueTaxInvoices();
  }
  if (imported < valid.length) {
    const skipped = valid.length - imported;
    errors.push(
      `${skipped} row${skipped === 1 ? " was" : "s were"} skipped: that lease already has a bill on the same due date`,
    );
  }
  return NextResponse.json({ imported: imported, errors: errors });
});
