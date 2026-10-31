import { addDays } from "date-fns";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { billRowsWithVat, nextInstallments } from "@/lib/payment-schedule";
import { issueDueTaxInvoices } from "@/lib/tax-documents";
import { prisma } from "@/lib/prisma";
/**
 * Daily job: gives every active lease its rent bills for the next 40 days,
 * continuing after its latest bill on the lease's own schedule (monthly,
 * quarterly, …), at most 12 new bills per lease per run.
 */
export const GET = withErrorHandler(async (request) => {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const horizon = addDays(today, 40);
  const leases = await prisma.lease.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true,
      startDate: true,
      endDate: true,
      rentAmount: true,
      installmentsPerYear: true,
      vatTreatment: true,
      vatRate: true,
      unit: { select: { property: { select: { brand: true } } } },
      payments: { orderBy: { dueDate: "desc" }, take: 1, select: { dueDate: true } },
    },
  });
  let leasesExtended = 0;
  let paymentsCreated = 0;
  const errors = [];
  for (const lease of leases) {
    try {
      const latestDueDate = lease.payments[0]?.dueDate ?? null;
      const rows = nextInstallments(lease, latestDueDate, horizon, 12);
      if (rows.length > 0) {
        const created = await prisma.payment.createMany({
          data: await billRowsWithVat(rows, { ...lease, brand: lease.unit.property.brand }),
          skipDuplicates: true,
        });
        if (created.count > 0) {
          leasesExtended++;
          paymentsCreated += created.count;
        }
      }
    } catch (error) {
      errors.push({ leaseId: lease.id, error: error instanceof Error ? error.message : String(error) });
    }
  }
  // Tax invoices for bills that fell due (UAE: within 14 days of the date of supply).
  const taxInvoices = await issueDueTaxInvoices();
  return NextResponse.json({
    ok: true,
    taxInvoicesIssued: taxInvoices.issued,
    taxInvoicesFailed: taxInvoices.failed,
    leasesChecked: leases.length,
    leasesExtended: leasesExtended,
    paymentsCreated: paymentsCreated,
    errors: errors,
    timestamp: new Date().toISOString(),
  });
});
export const runtime = "nodejs";
