// Reconstructed from the production build (module 178241).
import { addMonthsUTC } from "@/lib/dates";
export function buildPlanSchedule(e, a, n) {
  if (!Number.isInteger(a) || a < 1) {
    throw Error("installments must be a positive integer");
  }
  if (e < 0) {
    throw Error("totalAmount must be non-negative");
  }
  const r = Math.round(100 * e);
  const s = Math.floor(r / a);
  const i = r - s * a;
  const o = [];
  for (let e = 0; e < a; e++) {
    const r = e === a - 1 ? s + i : s;
    o.push({ dueDate: addMonthsUTC(n, e), amount: r / 100 });
  }
  return o;
}
