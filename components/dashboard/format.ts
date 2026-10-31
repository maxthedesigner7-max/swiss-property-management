// Formatting for the dashboard. Everything here gives identical text on the server and in every
// browser (no locale-dependent compact notation), so server-rendered values hydrate cleanly.

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parseMonthKey(key: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(key);
  return match ? { year: match[1], month: Number(match[2]) - 1 } : null;
}

/** "2026-10" → "Oct" (other labels pass through unchanged). */
export function shortMonth(key: string) {
  const parsed = parseMonthKey(key);
  return parsed ? SHORT_MONTHS[parsed.month] : key;
}

/** "2026-10" → "October 2026". */
export function longMonth(key: string) {
  const parsed = parseMonthKey(key);
  return parsed ? `${LONG_MONTHS[parsed.month]} ${parsed.year}` : key;
}

/** 12345.6 → "12,346". */
export function wholeNumber(value: number) {
  return Math.round(value).toLocaleString("en-US");
}

/** Axis ticks: 0 / 500 / 5K / 12.5K / 1.2M. */
export function axisAmount(value: number) {
  if (value >= 1e6) {
    return `${Math.round(value / 1e5) / 10}M`;
  }
  if (value >= 1e3) {
    return `${Math.round(value / 1e2) / 10}K`;
  }
  return String(Math.round(value));
}

/** Round axis ticks from 0 to just above `max`: about `count` steps of 1, 2, 2.5 or 5 × 10ⁿ. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) {
    return [0, 1];
  }
  const rough = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((multiple) => multiple * magnitude).find((candidate) => candidate >= rough) ?? 10 * magnitude;
  const steps = Math.ceil(max / step);
  return Array.from({ length: steps + 1 }, (_, index) => index * step);
}

/** Whole-number share of `part` in `whole`; 0 when there is no whole. */
export function percentOf(part: number, whole: number) {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

/** plural(1, "bill") → "1 bill"; plural(3, "bill") → "3 bills". */
export function plural(count: number, word: string, pluralWord = `${word}s`) {
  return `${count} ${count === 1 ? word : pluralWord}`;
}
