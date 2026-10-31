import type { Brand, Prisma, PrismaClient, PropertyType, UnitType, VatTreatment } from "@prisma/client";
import type { Company } from "@/lib/company";

/*
 * UAE VAT rules used by the app (Federal Decree-Law 8/2017 and its Executive Regulation):
 * - Residential rent is exempt; commercial rent and serviced / hotel apartments are 5%;
 *   the first residential supply within 3 years of completion is zero-rated.
 * - VAT can only be charged once the company is registered: from its effective date, and
 *   never without a TRN. Before that every bill is outside the VAT system.
 * - Rent on a lease is entered before VAT; the bill total is rent + VAT.
 * - Only Swiss Properties (the licensed, VAT-registered LLC) charges VAT. Swiss Homes is not a
 *   separate business: its rent is never taxed, never gets a tax invoice and stays out of the return.
 */

/** The workspace whose rent falls under the company's TRN. */
export const VAT_BRAND: Brand = "SWISS_PROPERTIES";

type Db = PrismaClient | Prisma.TransactionClient;

export const VAT_TREATMENT_LABELS: Record<VatTreatment, string> = {
  EXEMPT: "Exempt — residential",
  STANDARD: "Standard rated — 5% (commercial / serviced)",
  ZERO_RATED: "Zero rated — 0% (first residential supply)",
};

function round2(amount: number) {
  return Math.round(100 * amount) / 100;
}

/** True when VAT applies to a supply on `date`: registered, TRN entered, on/after the effective date. */
export function vatActiveOn(company: Pick<Company, "vatRegistered" | "trn" | "vatEffectiveDate">, date: Date) {
  return Boolean(
    company.vatRegistered &&
      company.trn &&
      company.vatEffectiveDate &&
      date.getTime() >= new Date(company.vatEffectiveDate).getTime(),
  );
}

const COMMERCIAL_UNITS: UnitType[] = ["COMMERCIAL", "RETAIL", "OFFICE"];
const COMMERCIAL_PROPERTIES: PropertyType[] = ["OFFICE", "RETAIL", "WAREHOUSE", "LAND"];

/** The usual VAT treatment for a unit, with the reason (staff can override it per lease). */
export function suggestVatTreatment(unitType: UnitType | null | undefined, propertyType: PropertyType | null | undefined) {
  if (propertyType === "HOTEL_APARTMENT") {
    return { treatment: "STANDARD" as VatTreatment, reason: "Hotel / serviced apartments are standard rated (5%)" };
  }
  if (unitType && COMMERCIAL_UNITS.includes(unitType)) {
    return { treatment: "STANDARD" as VatTreatment, reason: "Commercial units are standard rated (5%)" };
  }
  if (propertyType && COMMERCIAL_PROPERTIES.includes(propertyType)) {
    return { treatment: "STANDARD" as VatTreatment, reason: "Commercial property is standard rated (5%)" };
  }
  return { treatment: "EXEMPT" as VatTreatment, reason: "Residential rent is exempt from VAT" };
}

/** The rate a lease's treatment charges (the lease's own rate for STANDARD, else the company's). */
export function rateFor(treatment: VatTreatment, company: Pick<Company, "vatStandardRate">, leaseRate?: number | null) {
  if (treatment !== "STANDARD") {
    return 0;
  }
  return leaseRate && leaseRate > 0 ? leaseRate : company.vatStandardRate;
}

export interface LeaseVat {
  vatTreatment: VatTreatment;
  vatRate?: number | null;
  /** The brand of the lease's property: only VAT_BRAND is taxed. */
  brand: Brand;
}

export interface BillVat {
  netAmount: number;
  vatRate: number;
  vatAmount: number;
  /** Total the tenant owes: net + VAT. */
  amount: number;
  /** null = outside the VAT system (before registration). */
  vatTreatment: VatTreatment | null;
}

/** VAT added on top of a net (before-VAT) amount, for a bill due on `dueDate`. */
export function vatOnNet(netAmount: number, dueDate: Date, lease: LeaseVat, company: Company): BillVat {
  const net = round2(netAmount);
  if (lease.brand !== VAT_BRAND || !vatActiveOn(company, dueDate)) {
    return { netAmount: net, vatRate: 0, vatAmount: 0, amount: net, vatTreatment: null };
  }
  const rate = rateFor(lease.vatTreatment, company, lease.vatRate);
  const vat = round2(net * rate);
  return { netAmount: net, vatRate: rate, vatAmount: vat, amount: round2(net + vat), vatTreatment: lease.vatTreatment };
}

/** Splits a total that already includes VAT (amounts typed in by staff are totals). */
export function vatInTotal(total: number, dueDate: Date, lease: LeaseVat, company: Company): BillVat {
  const amount = round2(total);
  if (lease.brand !== VAT_BRAND || !vatActiveOn(company, dueDate)) {
    return { netAmount: amount, vatRate: 0, vatAmount: 0, amount, vatTreatment: null };
  }
  const rate = rateFor(lease.vatTreatment, company, lease.vatRate);
  const net = round2(amount / (1 + rate));
  return { netAmount: net, vatRate: rate, vatAmount: round2(amount - net), amount, vatTreatment: lease.vatTreatment };
}

/** Adds the VAT fields to new bill rows whose `amount` is the net (scheduled rent). */
export function withVat<T extends { amount: number; dueDate: Date }>(rows: T[], lease: LeaseVat, company: Company) {
  return rows.map((row) => ({ ...row, ...vatOnNet(row.amount, row.dueDate, lease, company) }));
}

/** Net (before-VAT) part of a bill; older bills without a breakdown are all net. */
export function netOf(payment: { amount: Prisma.Decimal | number | string; netAmount?: Prisma.Decimal | number | string | null }) {
  return Number(payment.netAmount ?? payment.amount);
}

/** Bills whose VAT may still be (re)calculated: nothing received, no tax invoice issued. */
export const restampableBillWhere: Prisma.PaymentWhereInput = {
  status: { in: ["PENDING", "OVERDUE"] },
  amountPaid: 0,
  paidDate: null,
  taxInvoice: { is: null },
};

/**
 * Recalculates VAT on a lease's open bills (after VAT registration, or a change of the
 * lease's VAT treatment). Only bills with nothing received and no tax invoice change;
 * their net amount is kept. Returns how many changed and the total VAT added (or removed).
 */
export async function restampLeaseBillsVat(
  db: Db,
  lease: LeaseVat & { id: string },
  company: Company,
  options: { dryRun?: boolean } = {},
) {
  const bills = await db.payment.findMany({
    where: { leaseId: lease.id, ...restampableBillWhere },
    select: { id: true, amount: true, netAmount: true, vatAmount: true, vatRate: true, vatTreatment: true, dueDate: true },
  });
  let changed = 0;
  let vatDelta = 0;
  for (const bill of bills) {
    const next = vatOnNet(netOf(bill), bill.dueDate, lease, company);
    const same =
      Math.round(100 * Number(bill.amount)) === Math.round(100 * next.amount) &&
      bill.vatTreatment === next.vatTreatment &&
      bill.netAmount != null;
    if (same) {
      continue;
    }
    changed++;
    vatDelta += next.vatAmount - Number(bill.vatAmount);
    if (!options.dryRun) {
      await db.payment.update({ where: { id: bill.id }, data: next });
    }
  }
  return { changed, vatDelta: round2(vatDelta) };
}

/** First day of each VAT tax period around `date`, in UAE calendar months. */
export function taxPeriodContaining(date: Date, company: Pick<Company, "vatReturnPeriod" | "vatPeriodStartMonth">) {
  const length = company.vatReturnPeriod === "MONTHLY" ? 1 : 3;
  const { year, month } = uaeYearMonth(date);
  const offset = (company.vatPeriodStartMonth - 1) % length;
  const index = Math.floor((month - offset) / length);
  const startMonth = index * length + offset;
  return { from: uaeMonthStart(year, startMonth), to: uaeMonthStart(year, startMonth + length) };
}

/** VAT return filing deadline: the 28th day after the end of the tax period. */
export function returnDueDate(periodEnd: Date) {
  return new Date(periodEnd.getTime() + 27 * 24 * 3600 * 1000);
}

/** Calendar year/month (0-11) of an instant in UAE time (UTC+4, no daylight saving). */
export function uaeYearMonth(date: Date) {
  const uae = new Date(date.getTime() + 4 * 3600 * 1000);
  return { year: uae.getUTCFullYear(), month: uae.getUTCMonth(), day: uae.getUTCDate() };
}

/** Midnight UAE time at the start of the given month (month may overflow). */
export function uaeMonthStart(year: number, month: number) {
  return new Date(Date.UTC(year, month, 1) - 4 * 3600 * 1000);
}

/** "2026-12-01" → midnight UAE time on that day. */
export function uaeDayStart(isoDate: string) {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day) - 4 * 3600 * 1000);
}

/** Midnight UAE → "YYYY-MM-DD" (the UAE calendar day of an instant). */
export function uaeIsoDate(date: Date) {
  const { year, month, day } = uaeYearMonth(date);
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Validates a TRN: 15 digits (spaces/dashes allowed); returns the digits or null. */
export function normalizeTrn(input: string) {
  const digits = input.replace(/[\s-]/g, "");
  return /^\d{15}$/.test(digits) ? digits : null;
}
