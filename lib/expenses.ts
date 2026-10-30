/** Expense categories, in the order the form lists them (matches the ExpenseCategory enum). */
export const EXPENSE_CATEGORIES = [
  "MAINTENANCE",
  "REPAIRS",
  "UTILITIES",
  "CLEANING",
  "LANDSCAPING",
  "INSURANCE",
  "MANAGEMENT_FEE",
  "LEGAL",
  "ADVERTISING",
  "OTHER",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  MAINTENANCE: "Maintenance",
  REPAIRS: "Repairs",
  UTILITIES: "Utilities",
  CLEANING: "Cleaning",
  LANDSCAPING: "Landscaping",
  INSURANCE: "Insurance",
  MANAGEMENT_FEE: "Management fee",
  LEGAL: "Legal",
  ADVERTISING: "Advertising",
  OTHER: "Other",
};

/**
 * Reads `from`+`to` (inclusive days) or `year` (+ optional `month`) into a UTC [from, to) range.
 * Returns null when the range is invalid.
 */
export function parseDateRange(searchParams: URLSearchParams): { from: Date; to: Date } | null {
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  let from: Date;
  let to: Date;
  if (fromParam && toParam) {
    from = new Date(`${fromParam}T00:00:00.000Z`);
    to = new Date(new Date(`${toParam}T00:00:00.000Z`).getTime() + 864e5);
  } else {
    const year = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
    const month = parseInt(searchParams.get("month") ?? "", 10);
    if (month >= 1 && month <= 12) {
      from = new Date(Date.UTC(year, month - 1, 1));
      to = new Date(Date.UTC(year, month, 1));
    } else {
      from = new Date(Date.UTC(year, 0, 1));
      to = new Date(Date.UTC(year + 1, 0, 1));
    }
  }
  return isNaN(from.getTime()) || isNaN(to.getTime()) || from >= to ? null : { from, to };
}
