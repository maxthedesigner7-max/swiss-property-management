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

export function isExpenseCategory(value: string): value is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(value);
}

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Reads `from`+`to` (inclusive days) or `year` (+ optional `month`) into a UTC [from, to) range.
 * Returns null when the range is invalid, including when only one of `from`/`to` is given.
 */
export function parseDateRange(searchParams: URLSearchParams): { from: Date; to: Date } | null {
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  let from: Date;
  let to: Date;
  if (fromParam || toParam) {
    if (!fromParam || !toParam || !DAY_PATTERN.test(fromParam) || !DAY_PATTERN.test(toParam)) {
      return null;
    }
    from = new Date(`${fromParam}T00:00:00.000Z`);
    to = new Date(new Date(`${toParam}T00:00:00.000Z`).getTime() + 864e5);
  } else {
    const yearParam = searchParams.get("year");
    const monthParam = searchParams.get("month");
    const year = yearParam ? Number(yearParam) : new Date().getFullYear();
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return null;
    }
    if (monthParam) {
      const month = Number(monthParam);
      if (!Number.isInteger(month) || month < 1 || month > 12) {
        return null;
      }
      from = new Date(Date.UTC(year, month - 1, 1));
      to = new Date(Date.UTC(year, month, 1));
    } else {
      from = new Date(Date.UTC(year, 0, 1));
      to = new Date(Date.UTC(year + 1, 0, 1));
    }
  }
  return isNaN(from.getTime()) || isNaN(to.getTime()) || from >= to ? null : { from, to };
}

/** One readable line from a failed zod parse, e.g. "description: Too small: expected …". */
export function firstIssueMessage(error: { issues: { path: PropertyKey[]; message: string }[] }): string {
  const issue = error.issues[0];
  if (!issue) {
    return "Invalid request";
  }
  return issue.path.length ? `${issue.path.map(String).join(".")}: ${issue.message}` : issue.message;
}
