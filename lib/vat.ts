export interface VatSale {
  base: number;
  rate: number;
}

/** VAT return totals. Sums in fils (1/100 AED) so rounding can't drift across many lines. */
export function computeVatReturn(sales: VatSale[], inputVatAmounts: number[]) {
  let outputBaseFils = 0;
  let outputVatFils = 0;
  for (const sale of sales) {
    outputBaseFils += Math.round(100 * sale.base);
    outputVatFils += Math.round(sale.base * sale.rate * 100);
  }
  const inputVatFils = inputVatAmounts.reduce((sum, amount) => sum + Math.round(100 * amount), 0);
  return {
    outputBase: outputBaseFils / 100,
    outputVat: outputVatFils / 100,
    inputVat: inputVatFils / 100,
    netVatPayable: (outputVatFils - inputVatFils) / 100,
  };
}
