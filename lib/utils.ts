import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string | null | undefined) {
  if (amount == null) {
    return "AED 0.00";
  }
  const value = typeof amount == "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }).format(value);
}

export function formatCurrencyCompact(amount: number | string | null | undefined) {
  if (amount == null) {
    return "AED 0";
  }
  const value = typeof amount == "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(date: Date | string | null | undefined) {
  return date
    ? new Intl.DateTimeFormat("en-AE", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(date))
    : "—";
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const PROPERTY_TYPE_LABELS: Record<string, string> = {
  APARTMENT: "Apartment",
  VILLA: "Villa",
  TOWNHOUSE: "Townhouse",
  STUDIO: "Studio",
  PENTHOUSE: "Penthouse",
  DUPLEX: "Duplex",
  LOFT: "Loft",
  HOTEL_APARTMENT: "Hotel Apartment",
  OFFICE: "Office",
  RETAIL: "Retail",
  WAREHOUSE: "Warehouse",
  MIXED_USE: "Mixed Use",
  LAND: "Land",
};

export function propertyTypeLabel(type: string) {
  return PROPERTY_TYPE_LABELS[type] ?? type;
}

const UNIT_TYPE_LABELS: Record<string, string> = {
  STUDIO: "Studio",
  ONE_BR: "1 BHK",
  TWO_BR: "2 BHK",
  THREE_BR: "3 BHK",
  FOUR_BR_PLUS: "4 BHK+",
  PENTHOUSE: "Penthouse",
  DUPLEX: "Duplex",
  VILLA: "Villa",
  TOWNHOUSE: "Townhouse",
  LOFT: "Loft",
  COMMERCIAL: "Commercial",
  RETAIL: "Retail",
  OFFICE: "Office",
};

export function unitTypeLabel(type: string) {
  return UNIT_TYPE_LABELS[type] ?? type;
}
