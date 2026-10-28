// Reconstructed from the production build (module 156572).
export function computeVatReturn(e, t) {
  let a = 0;
  let n = 0;
  for (let t of e) {
    a += Math.round(100 * t.base);
    n += Math.round(t.base * t.rate * 100);
  }
  const r = t.reduce((e, t) => e + Math.round(100 * t), 0);
  return {
    outputBase: a / 100,
    outputVat: n / 100,
    inputVat: r / 100,
    netVatPayable: (n - r) / 100,
  };
}
