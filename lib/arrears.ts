// Reconstructed from the production build (module 478130).
const t = ["current", "d1_30", "d31_60", "d61_90", "d90_plus"];
export const BUCKET_LABELS = {
  current: "Current",
  d1_30: "1–30 days",
  d31_60: "31–60 days",
  d61_90: "61–90 days",
  d90_plus: "90+ days",
};
export function daysOverdue(e, t) {
  return Math.floor((t.getTime() - e.getTime()) / 864e5);
}
function a() {
  return { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90_plus: 0 };
}
export function bucketArrears(e, s = new Date()) {
  let u = 0;
  const o = a();
  const i = { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90_plus: 0 };
  const c = new Map();
  const l = new Map();
  const d = [];
  for (let t of e) {
    const e = Math.round(100 * t.outstanding);
    const n = daysOverdue(t.dueDate, s);
    const m =
      n <= 0 ? "current" : n <= 30 ? "d1_30" : n <= 60 ? "d31_60" : n <= 90 ? "d61_90" : "d90_plus";
    u += e;
    o[m] += e;
    i[m] += 1;
    const p = c.get(t.propertyId) ?? {
      propertyName: t.propertyName,
      cents: 0,
      count: 0,
      buckets: a(),
    };
    p.cents += e;
    p.count += 1;
    p.buckets[m] += e;
    c.set(t.propertyId, p);
    const f = l.get(t.tenantId) ?? {
      tenantName: t.tenantName,
      cents: 0,
      count: 0,
      oldestDaysOverdue: 0,
    };
    f.cents += e;
    f.count += 1;
    f.oldestDaysOverdue = Math.max(f.oldestDaysOverdue, n);
    l.set(t.tenantId, f);
    d.push({ ...t, daysOverdue: n, bucket: m });
  }
  const m = t.map((e) => ({ key: e, label: BUCKET_LABELS[e], amount: o[e] / 100, count: i[e] }));
  const p = [...c.entries()]
    .map(([e, t]) => ({
      propertyId: e,
      propertyName: t.propertyName,
      amount: t.cents / 100,
      count: t.count,
      buckets: {
        current: t.buckets.current / 100,
        d1_30: t.buckets.d1_30 / 100,
        d31_60: t.buckets.d31_60 / 100,
        d61_90: t.buckets.d61_90 / 100,
        d90_plus: t.buckets.d90_plus / 100,
      },
    }))
    .sort((e, t) => t.amount - e.amount);
  const f = [...l.entries()]
    .map(([e, t]) => ({
      tenantId: e,
      tenantName: t.tenantName,
      amount: t.cents / 100,
      count: t.count,
      oldestDaysOverdue: t.oldestDaysOverdue,
    }))
    .sort((e, t) => t.amount - e.amount);
  return {
    asOf: s.toISOString(),
    totalOutstanding: u / 100,
    totalCount: e.length,
    buckets: m,
    byProperty: p,
    byTenant: f,
    rows: d,
  };
}
