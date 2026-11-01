import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { amountInWordsAED } from "@/lib/amount-in-words";
import { type Company, formatTrn, getCompany } from "@/lib/company";
import { BUSINESS_TIME_ZONE } from "@/lib/dates";
import { buildPaymentSchedule } from "@/lib/payment-schedule";
import { formatAed, longDate, shortDate } from "@/lib/pdf/brand";
import { prisma } from "@/lib/prisma";
import { VAT_BRAND, suggestVatTreatment } from "@/lib/vat";

/*
 * Everything a contract PDF prints, as one editable structure. The Contracts page can edit and
 * save it per lease and contract kind (ContractEdit); without a saved edit it is built from the
 * lease, the tenant and the company settings. The PDFs (lib/pdf/ContractDocument and
 * HostingContractDocument) only draw this content.
 */

export const CONTRACT_KINDS = ["tenancy", "hosting"] as const;
export type ContractKind = (typeof CONTRACT_KINDS)[number];

const DAY = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-11-01");
const AMOUNT = z.number().min(-100_000_000).max(100_000_000);
const ROW = z.object({ label: z.string().max(80), value: z.string().max(600) });
const POINT = z.object({ text: z.string().max(3000), important: z.boolean().optional() });

export const contractContentSchema = z.object({
  kind: z.enum(CONTRACT_KINDS),
  title: z.string().max(120),
  subtitle: z.string().max(200),
  contractRef: z.string().max(60),
  contractDate: DAY,
  /** Opening paragraph (tenancy contract). */
  intro: z.string().max(3000),
  /** Premises (tenancy) or the information table under the title (hosting). */
  details: z.array(ROW).max(30),
  /** Landlord / host. */
  partyA: z.object({ heading: z.string().max(80), rows: z.array(ROW).max(20) }),
  /** Tenant / guest. */
  partyB: z.object({ heading: z.string().max(80), rows: z.array(ROW).max(20) }),
  /** Term and rent figures (tenancy); the last one is highlighted. */
  term: z.array(ROW).max(12),
  rentNote: z.string().max(1500),
  schedule: z.array(z.object({ dueDate: DAY, rent: AMOUNT, vat: AMOUNT })).max(150),
  clauses: z.array(z.object({ title: z.string().max(200), points: z.array(POINT).max(30) })).max(60),
  /** Boxed notice after the clauses (hosting). */
  notice: z.object({ heading: z.string().max(120), points: z.array(z.string().max(1500)).max(20) }),
  signatureNote: z.string().max(1500),
  /** Signature boxes: label = role, value = printed name. */
  signatures: z.array(ROW).max(6),
});
export type ContractContent = z.infer<typeof contractContentSchema>;
export type ContractRow = ContractContent["details"][number];

/** The host who signs a hosting contract for the company (typed in on the Contracts page). */
export interface HostDetails {
  fullName?: string | null;
  nationality?: string | null;
  emiratesId?: string | null;
  contactNumber?: string | null;
}

export type LeaseForContract = Prisma.LeaseGetPayload<{
  include: { tenant: true; unit: { include: { property: true } }; payments: true };
}>;

export function loadLeaseForContract(leaseId: string) {
  return prisma.lease.findUnique({
    where: { id: leaseId },
    include: { tenant: true, unit: { include: { property: true } }, payments: { orderBy: { dueDate: "asc" } } },
  });
}

/** "2026-12-01": the calendar day of `date` in the UAE (bills due at UAE midnight are stored at 20:00 UTC). */
export function businessDay(date: Date | string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: BUSINESS_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(date));
}

/** A "YYYY-MM-DD" day as a Date at UAE noon, safe to format in any time zone. */
export function dayToDate(day: string) {
  const d = new Date(`${day}T12:00:00+04:00`);
  return isNaN(d.getTime()) ? new Date() : d;
}

/** A contract number made safe for a download file name (it may be typed in by hand). */
export function fileSafe(value: string) {
  return value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "contract";
}

/** Host details from the Contracts page's query string (hostFullName, hostNationality, …). */
export function hostFromSearch(search: URLSearchParams): HostDetails {
  return {
    fullName: search.get("hostFullName"),
    nationality: search.get("hostNationality"),
    emiratesId: search.get("hostEmiratesId"),
    contactNumber: search.get("hostContactNumber"),
  };
}

const round2 = (amount: number) => Math.round(amount * 100) / 100;
const orDash = (value: string | null | undefined) => (value && value.trim() ? value : "-");
const rows = (pairs: [string, string | null | undefined][]): ContractRow[] =>
  pairs.filter(([, value]) => value && value.trim()).map(([label, value]) => ({ label, value: value as string }));

function ordinal(day: number) {
  const suffix = day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
  return `${day}${suffix}`;
}

/** Whole months from start to the day after end (a 1 Jan – 31 Dec lease is 12 months). */
function termMonths(start: Date, end: Date | null) {
  if (!end) {
    return null;
  }
  const a = dayToDate(businessDay(start));
  const b = new Date(dayToDate(businessDay(end)).getTime() + 24 * 3600 * 1000);
  return Math.max(1, Math.round((b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + (b.getDate() - a.getDate()) / 30));
}

const FREQUENCY: Record<number, string> = { 12: "Monthly", 6: "Every 2 months", 4: "Quarterly", 2: "Every 6 months", 1: "Annually" };

const titleCase = (value: string) => value.replace(/_/g, " ").replace(/\b(\w)(\w*)/g, (_, a: string, b: string) => a + b.toLowerCase());

/** The annual tenancy contract as the lease, tenant and company settings describe it. */
export function buildTenancyContent(lease: LeaseForContract, company: Company): ContractContent {
  const { tenant, unit } = lease;
  const property = unit.property;
  // VAT is only part of the rent on standard-rated Swiss Properties leases.
  const vatRate = property.brand === VAT_BRAND && lease.vatTreatment === "STANDARD" ? lease.vatRate : 0;
  const installmentsPerYear = lease.installmentsPerYear || 12;
  // The schedule is the lease's own bills within its term; before any exist, the planned instalments.
  const startDay = businessDay(lease.startDate);
  const endDay = lease.endDate ? businessDay(lease.endDate) : null;
  const bills = lease.payments.filter((bill) => {
    const dueDay = businessDay(bill.dueDate);
    return dueDay >= startDay && (!endDay || dueDay <= endDay);
  });
  const schedule =
    bills.length > 0
      ? bills.map((bill) => {
          const vat = Number(bill.vatAmount ?? 0);
          return { dueDate: businessDay(bill.dueDate), rent: round2(bill.netAmount != null ? Number(bill.netAmount) : Number(bill.amount) - vat), vat };
        })
      : buildPaymentSchedule(lease.id, lease.startDate, lease.endDate, Number(lease.rentAmount), {
          installmentsPerYear,
          openEndedSeed: installmentsPerYear,
        }).map((row) => ({ dueDate: businessDay(row.dueDate), rent: row.amount, vat: round2(row.amount * vatRate) }));

  const monthlyRent = Number(lease.rentAmount);
  const months = termMonths(lease.startDate, lease.endDate);
  const perInstallment = round2(monthlyRent * (12 / installmentsPerYear));
  const contractRent = months ? round2(monthlyRent * months) : round2(monthlyRent * 12);
  const vatPct = Math.round(vatRate * 1000) / 10;
  const dueDay = Number(businessDay(lease.startDate).slice(8, 10)) || 1;
  const frequency = FREQUENCY[installmentsPerYear] ?? `${installmentsPerYear} per year`;
  const freqText = installmentsPerYear === 1 ? "1 annual instalment" : `${frequency.toLowerCase()} instalments`;
  const usage =
    suggestVatTreatment(unit.type, property.type).treatment === "STANDARD" && property.type !== "HOTEL_APARTMENT" ? "Commercial" : "Residential";
  const address = [property.street, property.city, property.emirate]
    .filter((part, index, parts) => part && parts.findIndex((other) => other?.toLowerCase() === part.toLowerCase()) === index)
    .concat(property.country || "United Arab Emirates")
    .join(", ");
  const personName = `${tenant.firstName} ${tenant.lastName}`;
  const tenantName = tenant.companyName || personName;
  const deposit = lease.depositAmount ? Number(lease.depositAmount) : null;
  const today = businessDay(new Date());
  const clause = (title: string, text: string) => ({ title, points: [{ text }] });

  return {
    kind: "tenancy",
    title: "TENANCY CONTRACT",
    subtitle: `${usage} lease agreement${months ? ` · ${months} months` : ""}`,
    contractRef: `CTR-${lease.id.slice(0, 8).toUpperCase()}-Y`,
    contractDate: today,
    intro: `This Tenancy Contract is made on ${longDate(dayToDate(today))} between the Landlord and the Tenant named below, who agree to the following terms for the lease of the premises described in this contract.`,
    partyA: {
      heading: "LANDLORD / LESSOR",
      rows: rows([
        ["Name", company.legalName],
        ["Address", company.address],
        ["Phone", company.phone],
        ["Email", company.email],
        ["TRN", company.vatRegistered && company.trn ? formatTrn(company.trn) : null],
      ]),
    },
    partyB: {
      heading: "TENANT / LESSEE",
      rows: rows([
        ["Name", tenantName],
        ["Represented by", tenant.companyName ? personName : null],
        ["Nationality", tenant.nationality],
        ["Emirates ID / Passport", tenant.emiratesId ?? tenant.nationalId],
        ["Phone", tenant.phone],
        ["Email", tenant.email],
        ["TRN", tenant.trn ? formatTrn(tenant.trn) : null],
      ]),
    },
    details: [
      { label: "Property", value: property.name },
      { label: "Unit No.", value: unit.unitNumber },
      { label: "Floor", value: unit.floor != null ? String(unit.floor) : "—" },
      { label: "Unit Type", value: titleCase(unit.type) },
      { label: "Usage", value: usage },
      { label: "Size", value: unit.sizeSqm ? `${unit.sizeSqm} sq m` : "—" },
      { label: "Address", value: address },
    ],
    term: [
      { label: "Start date", value: shortDate(lease.startDate) },
      { label: "End date", value: lease.endDate ? shortDate(lease.endDate) : "Open-ended" },
      { label: "Payments", value: frequency },
      { label: months ? `Rent for ${months} months` : "Annual rent", value: formatAed(contractRent) },
    ],
    rentNote: `(${amountInWordsAED(contractRent)})${vatPct > 0 ? `, excluding VAT at ${vatPct}%` : ""}. Monthly rent ${formatAed(monthlyRent)} · Instalment ${formatAed(perInstallment)} · Security deposit ${deposit ? formatAed(deposit) : "—"}`,
    schedule,
    clauses: [
      clause(
        "Rent and Payment",
        `The Tenant shall pay rent of ${formatAed(contractRent)} for the term of this contract${vatPct > 0 ? `, plus VAT at ${vatPct}%` : ""}, in ${freqText} of ${formatAed(perInstallment)} each, due on or before the dates in the payment schedule (the ${ordinal(dueDay)} of the relevant month). Rent paid late may attract a late fee as agreed between the parties and permitted by law.`,
      ),
      clause(
        "Use of Premises",
        `The premises shall be used for ${usage.toLowerCase()} purposes only. The Tenant shall not sublet, assign or share the premises, or any of its rights under this contract, without the Landlord's prior written consent.`,
      ),
      clause(
        "Maintenance",
        "The Tenant shall keep the premises in good and clean condition, report any damage or required repair promptly, and shall not make structural alterations without the Landlord's written approval. Major structural repairs remain the Landlord's responsibility unless caused by the Tenant.",
      ),
      clause(
        "Utilities and Services",
        "Unless agreed otherwise in writing, the Tenant is responsible for electricity, water, gas, cooling, internet and similar service charges for the term of this contract, and shall settle all such accounts before vacating.",
      ),
      clause(
        "Security Deposit",
        `A security deposit of ${deposit ? formatAed(deposit) : "the agreed amount"} is held against damage beyond normal wear and tear and any amounts unpaid by the Tenant. It shall be returned within 30 days of the Tenant vacating and handing over the premises, after inspection and settlement of all dues.`,
      ),
      clause(
        "Term, Renewal and Termination",
        lease.endDate
          ? `This contract runs from ${longDate(lease.startDate)} to ${longDate(lease.endDate)}. Either party wishing not to renew, or to change its terms, shall give the other at least 90 days' written notice before the expiry date. Early termination requires the written agreement of both parties.`
          : "This contract continues until terminated by either party with at least 90 days' written notice. The Landlord may terminate it for breach of any of its terms in accordance with applicable law.",
      ),
      clause(
        "Registration",
        "The Landlord shall register this contract with the competent authority of the Emirate (Ejari / Tawtheeq / Tasdeeq as applicable). Both parties shall provide the documents needed for registration.",
      ),
      clause(
        "Governing Law",
        "This contract is governed by the laws of the United Arab Emirates and the rental laws and regulations of the Emirate in which the premises are located. Any dispute shall be referred to the competent rental dispute authority of that Emirate.",
      ),
    ],
    notice: { heading: "", points: [] },
    signatureNote: "The parties have read and understood this contract and agree to be bound by its terms.",
    signatures: [
      { label: "LANDLORD", value: company.legalName },
      { label: "TENANT", value: tenantName },
      { label: "WITNESS", value: "" },
    ],
  };
}

const formatNumber = (amount: number) => new Intl.NumberFormat("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);

/**
 * The monthly hosting contract. Its clause wording is the company's own and is kept as written.
 * The parties' "Contact Number" rows show phone numbers (host: as typed, else the company phone).
 */
export function buildHostingContent(lease: LeaseForContract, company: Company, host: HostDetails = {}): ContractContent {
  const { tenant, unit } = lease;
  const rent = Number(lease.rentAmount);
  const deposit = lease.depositAmount ? Number(lease.depositAmount) : 0;
  const guestName = `${tenant.firstName} ${tenant.lastName}`;
  return {
    kind: "hosting",
    title: "HOSTING CONTRACT",
    subtitle: "Monthly hosting agreement",
    contractRef: `CTR-${lease.id.slice(0, 8).toUpperCase()}`,
    contractDate: businessDay(new Date()),
    intro: "",
    details: [
      { label: "Hosting period", value: `${shortDate(lease.startDate)} - ${lease.endDate ? shortDate(lease.endDate) : "Ongoing"}` },
      { label: "Tower name / Apartment no.", value: `${unit.property.name} / ${unit.unitNumber}` },
    ],
    partyA: {
      heading: "FIRST PARTY (HOST)",
      rows: [
        { label: "Full Name", value: orDash(host.fullName) },
        { label: "Nationality", value: orDash(host.nationality) },
        { label: "Emirates ID", value: orDash(host.emiratesId) },
        { label: "Contact Number", value: orDash(host.contactNumber?.trim() || company.phone) },
      ],
    },
    partyB: {
      heading: "SECOND PARTY (GUEST)",
      rows: [
        { label: "Full Name", value: orDash(guestName) },
        { label: "Nationality", value: orDash(tenant.nationality) },
        { label: "Passport No / EID", value: orDash(tenant.emiratesId ?? tenant.nationalId) },
        { label: "Contact Number", value: orDash(tenant.phone) },
      ],
    },
    term: [],
    rentNote: "",
    schedule: [],
    clauses: [
      {
        title: "Nature of Agreement",
        points: [{ text: "This agreement is a Hosting Contract only. It does not constitute a tenancy or lease agreement under Ajman Municipality or Ejari regulations." }],
      },
      {
        title: "Hosting Fee",
        points: [
          { text: `Total hosting amount: (Monthly) AED ${formatNumber(rent)} (In word) ${amountInWordsAED(rent)} Payable.` },
          { text: "The hosting fee is strictly non-refundable, if the Second Party vacates the property before the agreed end date." },
        ],
      },
      {
        title: "Security Deposit",
        points: [
          {
            text: deposit
              ? `A refundable security deposit of AED ${formatNumber(deposit)} (In word) ${amountInWordsAED(deposit)} is collected from the Second Party.`
              : "A refundable security deposit of AED - (In word) - is collected from the Second Party.",
          },
          { text: "The deposit will be refunded upon checkout, provided: Apartment key, No damage to the property; no missing items." },
        ],
      },
      {
        title: "Utilities & Usage",
        points: [
          { text: "The Second Party shall use utilities (water, electricity, sewage, internet) responsibly." },
          { text: "The Second Party undertakes to return the property in the same condition as received, excluding normal wear and tear." },
          { text: "If the property is returned unclean, AED 150 Will be deducted from the security deposit for cleaning.", important: true },
        ],
      },
      {
        title: "Payment Default & Termination",
        points: [
          { text: "In the event of payment delay or default, the First Party reserves the right to terminate this agreement immediately." },
          { text: "Upon termination under this clause, the security deposit shall be forfeited." },
        ],
      },
      {
        title: "Responsibility & Conduct",
        points: [
          { text: "The Second Party assumes full responsibility for the property from the commencement of this contract." },
          { text: "Any illegal activity, disturbance, subletting, or violation of UAE law shall result in immediate termination and legal liability." },
        ],
      },
      {
        title: "Occupancy Restrictions",
        points: [{ text: "The Second Party shall not sublet, share, or permit additional occupants without prior written approval from the First Party." }],
      },
      {
        title: "Renewal & Early Departure",
        points: [
          { text: "The Second Party must notify the First Party in advance of any renewal or early departure." },
          { text: "Failure to provide notice shall result in forfeiture of the security deposit." },
          { text: "After Monthly Rent Payment done for next Month. Contract will Auto Renewal for Next Month." },
        ],
      },
    ],
    notice: {
      heading: "IMPORTANT NOTICE",
      points: [
        "In case of payment delay, penalties may apply and the security deposit shall not be refunded.",
        "If payment delay and No response call or message The First Party reserves the right to FEWA, INTERNET, AC Cooling off, Smart Door Lock Password Change.",
      ],
    },
    signatureNote: "",
    signatures: [
      { label: "FIRST PARTY (HOST)", value: host.fullName?.trim() || company.legalName },
      { label: "SECOND PARTY (GUEST)", value: guestName },
    ],
  };
}

/** The content to print: the saved edit if there is a valid one, else built from the lease. */
export async function contractContentFor(lease: LeaseForContract, kind: ContractKind, host?: HostDetails) {
  const saved = await prisma.contractEdit.findUnique({ where: { leaseId_kind: { leaseId: lease.id, kind } } });
  if (saved) {
    const parsed = contractContentSchema.safeParse(saved.content);
    if (parsed.success && parsed.data.kind === kind) {
      return { content: parsed.data, edited: true, updatedAt: saved.updatedAt.toISOString(), updatedBy: saved.updatedBy };
    }
  }
  const company = await getCompany();
  return {
    content: kind === "tenancy" ? buildTenancyContent(lease, company) : buildHostingContent(lease, company, host),
    edited: false,
    updatedAt: null as string | null,
    updatedBy: null as string | null,
  };
}
