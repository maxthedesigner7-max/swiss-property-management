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
  if (!Number.isFinite(value)) {
    return "AED 0";
  }
  // Built by hand: Intl's compact notation differs between Node and browsers ("AED 10K" vs
  // "AED 10.0K"), which breaks hydration of server-rendered pages.
  const units = [
    { size: 1e3, suffix: "K" },
    { size: 1e6, suffix: "M" },
    { size: 1e9, suffix: "B" },
  ];
  const abs = Math.abs(value);
  const oneDecimal = (n: number) => Math.round(n * 10) / 10;
  let index = units.findLastIndex(({ size }) => oneDecimal(abs) >= size);
  // 999,960 would read "1000K"; move up to "1M".
  if (index >= 0 && index < units.length - 1 && oneDecimal(abs / units[index].size) >= 1000) {
    index++;
  }
  const text = index < 0 ? `${oneDecimal(abs)}` : `${oneDecimal(abs / units[index].size)}${units[index].suffix}`;
  return `${value < 0 && text !== "0" ? "-" : ""}AED ${text}`;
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
