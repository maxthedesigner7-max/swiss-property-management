// Reconstructed from the production build (module 741386).
const w3 = [
  "Rent Income",
  "Late Fee",
  "Deposit Forfeiture",
  "Parking Fee",
  "Key Money",
  "Utility Recovery",
  "Other Income",
];
const w6 = [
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
const w4 = ["Rent Discount", "Write-Off", "Correction", "Credit Note", "Other Adjustment"];
export function categoriesForType(e) {
  return e === "INCOME" ? w3 : e === "EXPENSE" ? w6 : w4;
}
