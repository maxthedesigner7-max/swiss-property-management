// Reconstructed from the production build (module 93984).
import { z } from "zod";
import { addMonthsUTC } from "@/lib/dates";
export const installmentsPerYearSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(4),
  z.literal(6),
  z.literal(12),
]);
function r(e) {
  return `${e.getUTCFullYear()}-${e.getUTCMonth()}`;
}
export async function reconcileLeaseSchedule(e, a, n = {}) {
  const i = n.openEndedSeed ?? 3;
  const l = 12 / (a.installmentsPerYear ?? 12);
  const o = Number(a.rentAmount) * l;
  const u = new Date(a.startDate);
  const d = a.endDate ? new Date(a.endDate) : null;
  const c = new Date();
  c.setUTCHours(0, 0, 0, 0);
  const p = new Set(
    (await e.payment.findMany({ where: { leaseId: a.id }, select: { dueDate: true } })).map((e) =>
      r(new Date(e.dueDate)),
    ),
  );
  const h = [];
  if (d) {
    for (let e = 0; e * l < 600; e++) {
      const n = addMonthsUTC(u, e * l);
      if (n > d) {
        break;
      }
      if (!p.has(r(n))) {
        h.push({ leaseId: a.id, amount: o, dueDate: n, status: "PENDING" });
        p.add(r(n));
      }
    }
  } else {
    let e = 0;
    for (let n = 0; n * l < 600 && e < i; n++) {
      const s = addMonthsUTC(u, n * l);
      if (!(s < c)) {
        e++;
        if (!p.has(r(s))) {
          h.push({ leaseId: a.id, amount: o, dueDate: s, status: "PENDING" });
          p.add(r(s));
        }
      }
    }
  }
  let w = 0;
  if (h.length > 0) {
    w = (await e.payment.createMany({ data: h, skipDuplicates: true })).count ?? h.length;
  }
  let R = 0;
  if (d) {
    R =
      (
        await e.payment.deleteMany({
          where: { leaseId: a.id, dueDate: { gt: d }, status: "PENDING", paidDate: null },
        })
      ).count ?? 0;
  }
  let m = 0;
  if (n.restampRent) {
    m =
      (
        await e.payment.updateMany({
          where: { leaseId: a.id, dueDate: { gte: c }, status: "PENDING", paidDate: null },
          data: { amount: o },
        })
      ).count ?? 0;
  }
  return { created: w, deleted: R, restamped: m };
}
export async function clearFuturePendingPayments(e, t, a) {
  return (
    (
      await e.payment.deleteMany({
        where: { leaseId: t, dueDate: { gt: a }, status: "PENDING", paidDate: null },
      })
    ).count ?? 0
  );
}
export function buildPaymentSchedule(e, a, n, r, s = {}) {
  const i = s.openEndedSeed ?? 3;
  const l = s.startIndex ?? 0;
  const o = 12 / (s.installmentsPerYear ?? 12);
  const u = r * o;
  const d = n ? 600 : l + i;
  const c = [];
  for (let r = l; r < d; r++) {
    const i = addMonthsUTC(a, r * o);
    if (
      (n && i > n) ||
      (c.push({ leaseId: e, amount: u, dueDate: i, status: "PENDING" }),
      s.maxRows && c.length >= s.maxRows)
    ) {
      break;
    }
  }
  return c;
}
