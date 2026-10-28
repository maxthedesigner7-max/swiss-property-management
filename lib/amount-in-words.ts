// Reconstructed from the production build (module 400683).
const t = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const n = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const i = [
  { value: 1e9, label: "Billion" },
  { value: 1e6, label: "Million" },
  { value: 1e3, label: "Thousand" },
];
function r(e) {
  const i = [];
  if (e >= 100) {
    i.push(`${t[Math.floor(e / 100)]} Hundred`);
    e %= 100;
  }
  if (e >= 20) {
    const r = n[Math.floor(e / 10)];
    i.push(e % 10 > 0 ? `${r}-${t[e % 10]}` : r);
  } else {
    if (e > 0) {
      i.push(t[e]);
    }
  }
  return i.join(" ");
}
function o(e) {
  const t = Math.floor(Math.abs(e));
  if (t === 0) {
    return "Zero";
  }
  let n = t;
  const o = [];
  for (let { value, label } of i) {
    if (n >= value) {
      const i = Math.floor(n / value);
      o.push(`${r(i)} ${label}`);
      n %= value;
    }
  }
  if (n > 0) {
    o.push(r(n));
  }
  return o.join(" ");
}
export function amountInWordsAED(e) {
  const t = Math.round(100 * Math.abs(e));
  const n = Math.floor(t / 100);
  const i = t % 100;
  let r = `${o(n)} Dirham${n === 1 ? "" : "s"}`;
  if (i > 0) {
    r += ` and ${o(i)} Fils`;
  }
  return `${r} Only`;
}
