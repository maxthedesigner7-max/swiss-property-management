import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { amountInWordsAED } from "@/lib/amount-in-words";
import { type Company, getCompany } from "@/lib/company";
import { BUSINESS_TIME_ZONE } from "@/lib/dates";
import { shortDate } from "@/lib/pdf/brand";
import { prisma } from "@/lib/prisma";

/*
 * Everything a Monthly Hosting Contract PDF prints, as one editable structure.
 * The Contracts page can edit and save it per lease (ContractEdit); without a
 * saved edit it is built from the lease, the tenant, and the company settings.
 * The PDF (lib/pdf/HostingContractDocument) only draws this content.
 */

export const CONTRACT_KINDS = ["hosting"] as const;
export type ContractKind = (typeof CONTRACT_KINDS)[number];

const DAY = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-11-01");
const AMOUNT = z.number().min(-100_000_000).max(100_000_000);
const ROW = z.object({ label: z.string().max(80), value: z.string().max(600) });
const POINT = z.object({ text: z.string().max(3000), important: z.boolean().optional() });

export const contractContentSchema = z.object({
  kind: z.enum(CONTRACT_KINDS).default("hosting"),
  title: z.string().max(120),
  subtitle: z.string().max(200),
  contractRef: z.string().max(60),
  contractDate: DAY,
  intro: z.string().max(3000).default(""),
  /** Information table under the title (hosting period, apartment no, etc.). */
  details: z.array(ROW).max(30),
  /** First party (Host). */
  partyA: z.object({ heading: z.string().max(80), rows: z.array(ROW).max(20) }),
  /** Second party (Guest). */
  partyB: z.object({ heading: z.string().max(80), rows: z.array(ROW).max(20) }),
  term: z.array(ROW).max(12).default([]),
  rentNote: z.string().max(1500).default(""),
  schedule: z.array(z.object({ dueDate: DAY, rent: AMOUNT, vat: AMOUNT })).max(150).default([]),
  clauses: z.array(z.object({ title: z.string().max(200), points: z.array(POINT).max(30) })).max(60),
  /** Boxed notice after the clauses. */
  notice: z.object({ heading: z.string().max(120), points: z.array(z.string().max(1500)).max(20) }),
  signatureNote: z.string().max(1500).default(""),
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

/** "2026-12-01": the calendar day of `date` in the UAE. */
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

const orDash = (value: string | null | undefined) => (value && value.trim() ? value : "-");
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
export async function contractContentFor(lease: LeaseForContract, kind: ContractKind = "hosting", host?: HostDetails) {
  const saved = await prisma.contractEdit.findUnique({ where: { leaseId_kind: { leaseId: lease.id, kind } } });
  if (saved) {
    const parsed = contractContentSchema.safeParse(saved.content);
    if (parsed.success && parsed.data.kind === kind) {
      return { content: parsed.data, edited: true, updatedAt: saved.updatedAt.toISOString(), updatedBy: saved.updatedBy };
    }
  }
  const company = await getCompany();
  return {
    content: buildHostingContent(lease, company, host),
    edited: false,
    updatedAt: null as string | null,
    updatedBy: null as string | null,
  };
}
