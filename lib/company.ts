import type { CompanySettings } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/** What the app uses until an admin saves Account > Company. */
export const DEFAULT_COMPANY = {
  legalName: process.env.COMPANY_NAME ?? "Swiss Properties Management LLC",
  address: process.env.COMPANY_ADDRESS ?? "Al Ammar bin Yasir St, Al Rashidiya 1, Ajman, United Arab Emirates",
  phone: "+971 55 187 2442",
  email: "info@swissproperties.net",
  website: "www.swissproperties.net",
};

export type Company = Pick<
  CompanySettings,
  | "legalName"
  | "address"
  | "phone"
  | "email"
  | "website"
  | "vatRegistered"
  | "trn"
  | "vatEffectiveDate"
  | "vatStandardRate"
  | "vatReturnPeriod"
  | "vatPeriodStartMonth"
>;

const FALLBACK: Company = {
  ...DEFAULT_COMPANY,
  vatRegistered: false,
  trn: null,
  vatEffectiveDate: null,
  vatStandardRate: 0.05,
  vatReturnPeriod: "QUARTERLY",
  vatPeriodStartMonth: 1,
};

// Read on every PDF and bill; cached briefly in this process and cleared on save.
let cached: { value: Company; at: number } | null = null;
const CACHE_MS = 30_000;

export async function getCompany(): Promise<Company> {
  if (cached && Date.now() - cached.at < CACHE_MS) {
    return cached.value;
  }
  const row = await prisma.companySettings.findUnique({ where: { id: "default" } });
  const value = row ?? FALLBACK;
  cached = { value, at: Date.now() };
  return value;
}

export function clearCompanyCache() {
  cached = null;
}

/** "100123456789003" → "100-1234-5678-9003" (how the FTA certificate prints it). */
export function formatTrn(trn: string | null | undefined) {
  if (!trn) {
    return "";
  }
  const digits = trn.replace(/\D/g, "");
  return digits.length === 15
    ? `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}-${digits.slice(11)}`
    : trn;
}

/** The company block every PDF footer prints. */
export function companyFooter(company: Company) {
  return {
    name: company.legalName,
    address: company.address,
    contactLine: [company.phone && `Tel ${company.phone}`, company.email].filter(Boolean).join(" · "),
    website: company.website,
  };
}
