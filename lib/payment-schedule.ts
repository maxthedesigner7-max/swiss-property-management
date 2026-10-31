import type { Brand, Prisma, PrismaClient, VatTreatment } from "@prisma/client";
import { z } from "zod";
import { getCompany } from "@/lib/company";
import { prisma } from "@/lib/prisma";
import { addMonthsUTC } from "@/lib/dates";
import { vatOnNet, withVat } from "@/lib/vat";
export const installmentsPerYearSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(4),
  z.literal(6),
  z.literal(12),
]);

export type InstallmentsPerYear = z.infer<typeof installmentsPerYearSchema>;

type Db = PrismaClient | Prisma.TransactionClient;

export interface ScheduledLease {
  id: string;
  rentAmount: Prisma.Decimal | number | string;
  startDate: Date | string;
  endDate: Date | string | null;
  installmentsPerYear?: number | null;
  vatTreatment?: VatTreatment | null;
  vatRate?: number | null;
  /** The property's brand; looked up when not given. */
  brand?: Brand | null;
}

/** The brand of a lease's property (VAT only applies to one brand). */
async function brandOfLease(db: Db, leaseId: string): Promise<Brand> {
  const lease = await db.lease.findUnique({
    where: { id: leaseId },
    select: { unit: { select: { property: { select: { brand: true } } } } },
  });
  return lease?.unit.property.brand ?? "SWISS_PROPERTIES";
}

/** The VAT facts of a lease: treatment, rate and its property's brand. */
export async function leaseVatOf(
  db: Db,
  lease: { id: string; vatTreatment?: VatTreatment | null; vatRate?: number | null; brand?: Brand | null },
) {
  return {
    vatTreatment: lease.vatTreatment ?? "EXEMPT",
    vatRate: lease.vatRate ?? 0,
    brand: lease.brand ?? (await brandOfLease(db, lease.id)),
  };
}

/**
 * New bill rows with VAT added on top of their (net) rent amount, per the lease's VAT
 * treatment, its brand and the company's VAT registration. Use for every scheduled bill.
 * Pass the transaction as `db` when the lease was created inside it.
 */
export async function billRowsWithVat<T extends { amount: number; dueDate: Date }>(
  rows: T[],
  lease: { id: string; vatTreatment?: VatTreatment | null; vatRate?: number | null; brand?: Brand | null },
  db: Db = prisma,
) {
  return withVat(rows, await leaseVatOf(db, lease), await getCompany());
}

// Rent is entered per month; with fewer installments a year each one covers several months.
function monthKey(date: Date) {
  return `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
}
/**
 * Brings a lease's unpaid PENDING installments in line with its current terms.
 * Fixed-term leases get every missing installment up to the end date, and unpaid
 * ones after it are deleted; open-ended leases get the next `openEndedSeed`
 * installments from today. With `restampRent`, future unpaid installments take the
 * current rent. Paid installments are never touched.
 */
export async function reconcileLeaseSchedule(
  db: Db,
  lease: ScheduledLease,
  options: { openEndedSeed?: number; restampRent?: boolean } = {},
) {
  const openEndedSeed = options.openEndedSeed ?? 3;
  const monthsPerInstallment = 12 / (lease.installmentsPerYear ?? 12);
  const installmentAmount = Number(lease.rentAmount) * monthsPerInstallment;
  const startDate = new Date(lease.startDate);
  const endDate = lease.endDate ? new Date(lease.endDate) : null;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const existingMonths = new Set(
    (await db.payment.findMany({ where: { leaseId: lease.id }, select: { dueDate: true } })).map((payment) =>
      monthKey(new Date(payment.dueDate)),
    ),
  );
  const toCreate: Prisma.PaymentCreateManyInput[] = [];
  if (endDate) {
    // 600 months (50 years) is a safety cap on the loop.
    for (let index = 0; index * monthsPerInstallment < 600; index++) {
      const dueDate = addMonthsUTC(startDate, index * monthsPerInstallment);
      if (dueDate > endDate) {
        break;
      }
      if (!existingMonths.has(monthKey(dueDate))) {
        toCreate.push({ leaseId: lease.id, amount: installmentAmount, dueDate, status: "PENDING" });
        existingMonths.add(monthKey(dueDate));
      }
    }
  } else {
    let upcomingCount = 0;
    for (let index = 0; index * monthsPerInstallment < 600 && upcomingCount < openEndedSeed; index++) {
      const dueDate = addMonthsUTC(startDate, index * monthsPerInstallment);
      if (!(dueDate < today)) {
        upcomingCount++;
        if (!existingMonths.has(monthKey(dueDate))) {
          toCreate.push({ leaseId: lease.id, amount: installmentAmount, dueDate, status: "PENDING" });
          existingMonths.add(monthKey(dueDate));
        }
      }
    }
  }
  let created = 0;
  const company = await getCompany();
  const vatFacts = await leaseVatOf(db, lease);
  if (toCreate.length > 0) {
    const rows = withVat(toCreate as (Prisma.PaymentCreateManyInput & { amount: number; dueDate: Date })[], vatFacts, company);
    created = (await db.payment.createMany({ data: rows, skipDuplicates: true })).count ?? toCreate.length;
  }
  let deleted = 0;
  if (endDate) {
    deleted =
      (
        await db.payment.deleteMany({
          where: {
            leaseId: lease.id,
            dueDate: { gt: endDate },
            status: "PENDING",
            paidDate: null,
            taxInvoice: { is: null },
          },
        })
      ).count ?? 0;
  }
  let restamped = 0;
  if (options.restampRent) {
    // Per bill: VAT depends on each bill's due date (VAT registration date).
    const open = await db.payment.findMany({
      where: { leaseId: lease.id, dueDate: { gte: today }, status: "PENDING", paidDate: null, taxInvoice: { is: null } },
      select: { id: true, dueDate: true },
    });
    for (const bill of open) {
      await db.payment.update({
        where: { id: bill.id },
        data: vatOnNet(installmentAmount, bill.dueDate, vatFacts, company),
      });
    }
    restamped = open.length;
  }
  return { created: created, deleted: deleted, restamped: restamped };
}
/**
 * The lease's next rent installments after the bill due on `after` (from the lease
 * start when null), up to `until` (no limit when null) and the lease end, at most
 * `maxRows`. Due dates are counted from the lease start in steps of its
 * installment period, and each installment covers that many months of rent, so a
 * quarterly lease keeps getting quarterly bills. An installment in the same month
 * as `after` is skipped (that month is already billed).
 */
export function nextInstallments(lease: ScheduledLease, after: Date | null, until: Date | null, maxRows: number) {
  const parsedInstallments = installmentsPerYearSchema.safeParse(lease.installmentsPerYear ?? 12);
  const monthsPerInstallment = 12 / (parsedInstallments.success ? parsedInstallments.data : 12);
  const installmentAmount = Number(lease.rentAmount) * monthsPerInstallment;
  const startDate = new Date(lease.startDate);
  const endDate = lease.endDate ? new Date(lease.endDate) : null;
  const rows: { leaseId: string; amount: number; dueDate: Date; status: "PENDING" }[] = [];
  // 600 months (50 years) is a safety cap on the loop.
  for (let index = 0; index * monthsPerInstallment < 600 && rows.length < maxRows; index++) {
    const dueDate = addMonthsUTC(startDate, index * monthsPerInstallment);
    if ((until && dueDate > until) || (endDate && dueDate > endDate)) {
      break;
    }
    if (after && (dueDate <= after || monthKey(dueDate) === monthKey(after))) {
      continue;
    }
    rows.push({ leaseId: lease.id, amount: installmentAmount, dueDate, status: "PENDING" });
  }
  return rows;
}
/** Deletes the lease's unpaid PENDING installments due after `after`; returns how many. */
export async function clearFuturePendingPayments(db: Db, leaseId: string, after: Date) {
  return (
    (
      await db.payment.deleteMany({
        where: { leaseId: leaseId, dueDate: { gt: after }, status: "PENDING", paidDate: null, taxInvoice: { is: null } },
      })
    ).count ?? 0
  );
}
/**
 * Installment rows for a new lease, from installment number `startIndex`: up to the
 * end date for a fixed-term lease, or `openEndedSeed` installments for an open-ended one.
 */
export function buildPaymentSchedule(
  leaseId: string,
  startDate: Date,
  endDate: Date | null,
  monthlyRent: number,
  options: { openEndedSeed?: number; startIndex?: number; installmentsPerYear?: number; maxRows?: number } = {},
) {
  const openEndedSeed = options.openEndedSeed ?? 3;
  const startIndex = options.startIndex ?? 0;
  const monthsPerInstallment = 12 / (options.installmentsPerYear ?? 12);
  const installmentAmount = monthlyRent * monthsPerInstallment;
  const endIndex = endDate ? 600 : startIndex + openEndedSeed;
  const rows: { leaseId: string; amount: number; dueDate: Date; status: "PENDING" }[] = [];
  for (let index = startIndex; index < endIndex; index++) {
    const dueDate = addMonthsUTC(startDate, index * monthsPerInstallment);
    if (endDate && dueDate > endDate) {
      break;
    }
    rows.push({ leaseId, amount: installmentAmount, dueDate, status: "PENDING" });
    if (options.maxRows && rows.length >= options.maxRows) {
      break;
    }
  }
  return rows;
}
