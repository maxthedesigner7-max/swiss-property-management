export interface PropertyFinancials {
  estimatedValue: number | null;
  annualRentIncome: number;
  annualExpenses: number;
  totalUnits: number;
  occupiedUnits: number;
}

/** `part` as a percentage of `whole`, rounded to 2 decimals. */
const percentOf = (part: number, whole: number) => Math.round((part / whole) * 1e4) / 100;

/** NOI, yields, occupancy and expense ratio for one property. */
export function computePropertyMetrics(financials: PropertyFinancials) {
  const { estimatedValue, annualRentIncome, annualExpenses, totalUnits, occupiedUnits } = financials;
  const noi = (Math.round(100 * annualRentIncome) - Math.round(100 * annualExpenses)) / 100;
  const hasValuation = estimatedValue !== null && estimatedValue > 0;
  return {
    estimatedValue,
    annualRentIncome,
    annualExpenses,
    noi,
    grossYield: hasValuation ? percentOf(annualRentIncome, estimatedValue) : null,
    capRate: hasValuation ? percentOf(noi, estimatedValue) : null,
    occupancyRate: totalUnits > 0 ? percentOf(occupiedUnits, totalUnits) : 0,
    expenseRatio: annualRentIncome > 0 ? percentOf(annualExpenses, annualRentIncome) : null,
  };
}

/** The same metrics for a whole portfolio; valuations only count where a property has one. */
export function computePortfolioMetrics(properties: PropertyFinancials[]) {
  let valueFils = 0;
  let anyValuation = false;
  let incomeFils = 0;
  let expensesFils = 0;
  let totalUnits = 0;
  let occupiedUnits = 0;
  for (const property of properties) {
    if (property.estimatedValue !== null && property.estimatedValue > 0) {
      valueFils += Math.round(100 * property.estimatedValue);
      anyValuation = true;
    }
    incomeFils += Math.round(100 * property.annualRentIncome);
    expensesFils += Math.round(100 * property.annualExpenses);
    totalUnits += property.totalUnits;
    occupiedUnits += property.occupiedUnits;
  }
  return computePropertyMetrics({
    estimatedValue: anyValuation ? valueFils / 100 : null,
    annualRentIncome: incomeFils / 100,
    annualExpenses: expensesFils / 100,
    totalUnits,
    occupiedUnits,
  });
}
