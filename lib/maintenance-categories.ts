import type { JournalEntryType } from "@prisma/client";

const INCOME_CATEGORIES = [
  "Rent Income",
  "Late Fee",
  "Deposit Forfeiture",
  "Parking Fee",
  "Key Money",
  "Utility Recovery",
  "Other Income",
];
const EXPENSE_CATEGORIES = [
  "Maintenance",
  "Utilities",
  "Insurance",
  "Management Fee",
  "Repairs",
  "Cleaning",
  "Landscaping",
  "Legal",
  "Advertising",
  "Other",
];
const ADJUSTMENT_CATEGORIES = ["Rent Discount", "Write-Off", "Correction", "Credit Note", "Other Adjustment"];

/** Category choices for a journal entry of the given type. */
export function categoriesForType(type: JournalEntryType) {
  return type === "INCOME" ? INCOME_CATEGORIES : type === "EXPENSE" ? EXPENSE_CATEGORIES : ADJUSTMENT_CATEGORIES;
}
