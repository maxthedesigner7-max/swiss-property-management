// Reconstructed from the production build (module 998573).
const t = (e, t) => Math.round((e / t) * 1e4) / 100;
export function computePropertyMetrics(e) {
  const { estimatedValue, annualRentIncome, annualExpenses, totalUnits, occupiedUnits } = e;
  const s = (Math.round(100 * annualRentIncome) - Math.round(100 * annualExpenses)) / 100;
  const l = estimatedValue !== null && estimatedValue > 0;
  return {
    estimatedValue: estimatedValue,
    annualRentIncome: annualRentIncome,
    annualExpenses: annualExpenses,
    noi: s,
    grossYield: l ? t(annualRentIncome, estimatedValue) : null,
    capRate: l ? t(s, estimatedValue) : null,
    occupancyRate: totalUnits > 0 ? t(occupiedUnits, totalUnits) : 0,
    expenseRatio: annualRentIncome > 0 ? t(annualExpenses, annualRentIncome) : null,
  };
}
export function computePortfolioMetrics(e) {
  let t = 0;
  let n = false;
  let r = 0;
  let i = 0;
  let o = 0;
  let s = 0;
  for (let a of e) {
    if (a.estimatedValue !== null && a.estimatedValue > 0) {
      t += Math.round(100 * a.estimatedValue);
      n = true;
    }
    r += Math.round(100 * a.annualRentIncome);
    i += Math.round(100 * a.annualExpenses);
    o += a.totalUnits;
    s += a.occupiedUnits;
  }
  return computePropertyMetrics({
    estimatedValue: n ? t / 100 : null,
    annualRentIncome: r / 100,
    annualExpenses: i / 100,
    totalUnits: o,
    occupiedUnits: s,
  });
}
