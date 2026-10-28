const ONES = [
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
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const SCALES = [
  { value: 1e9, label: "Billion" },
  { value: 1e6, label: "Million" },
  { value: 1e3, label: "Thousand" },
];

/** Words for 1–999 ("Three Hundred Forty-Two"). */
function belowThousandInWords(value: number) {
  const parts: string[] = [];
  if (value >= 100) {
    parts.push(`${ONES[Math.floor(value / 100)]} Hundred`);
    value %= 100;
  }
  if (value >= 20) {
    const tens = TENS[Math.floor(value / 10)];
    parts.push(value % 10 > 0 ? `${tens}-${ONES[value % 10]}` : tens);
  } else {
    if (value > 0) {
      parts.push(ONES[value]);
    }
  }
  return parts.join(" ");
}

function wholeNumberInWords(amount: number) {
  const whole = Math.floor(Math.abs(amount));
  if (whole === 0) {
    return "Zero";
  }
  let remaining = whole;
  const parts: string[] = [];
  for (const { value, label } of SCALES) {
    if (remaining >= value) {
      const count = Math.floor(remaining / value);
      parts.push(`${belowThousandInWords(count)} ${label}`);
      remaining %= value;
    }
  }
  if (remaining > 0) {
    parts.push(belowThousandInWords(remaining));
  }
  return parts.join(" ");
}

/** Cheque/receipt wording, e.g. 1250.5 → "One Thousand Two Hundred Fifty Dirhams and Fifty Fils Only". */
export function amountInWordsAED(amount: number) {
  const totalFils = Math.round(100 * Math.abs(amount));
  const dirhams = Math.floor(totalFils / 100);
  const fils = totalFils % 100;
  let words = `${wholeNumberInWords(dirhams)} Dirham${dirhams === 1 ? "" : "s"}`;
  if (fils > 0) {
    words += ` and ${wholeNumberInWords(fils)} Fils`;
  }
  return `${words} Only`;
}
