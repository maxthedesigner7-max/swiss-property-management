// Reconstructed from the production build (module 676889).
const t = (e, t) => Math.floor((e.getTime() - t.getTime()) / 864e5);
export function scoreTenantRisk(e, a = new Date()) {
  const r = e
    .filter((e) => e.dueDate.getTime() <= a.getTime())
    .sort((e, t) => e.dueDate.getTime() - t.dueDate.getTime());
  if (r.length === 0) {
    return {
      score: 0,
      tier: "LOW",
      factors: [],
      onTimeRate: 1,
      duePaymentCount: 0,
      overdueCount: 0,
      overdueAmount: 0,
      maxDaysOverdue: 0,
    };
  }
  let n = 0;
  let i = 0;
  let s = 0;
  let o = 0;
  let l = 0;
  const u = [];
  for (let e of r) {
    const r = e.status === "PAID";
    const d = !!r && !!e.paidDate && t(e.paidDate, e.dueDate) > 0;
    const p =
      e.status === "OVERDUE" || e.status === "PARTIAL" || (!r && e.dueDate.getTime() < a.getTime());
    if (r) {
      if (d) {
        i++;
      } else {
        n++;
      }
      u.push(d);
    } else {
      if (p) {
        s++;
        o += Math.round(100 * Math.abs(e.amount));
        l = Math.max(l, t(a, e.dueDate));
        u.push(true);
      } else {
        u.push(false);
      }
    }
  }
  const d = n / r.length;
  const p = [];
  const c = Math.round((1 - d) * 40);
  if (c > 0) {
    p.push({ label: `On-time rate ${Math.round(100 * d)}%`, points: c });
  }
  const h = l > 0 ? Math.round((Math.min(l, 90) / 90) * 35) : 0;
  if (h > 0) {
    p.push({ label: `Overdue up to ${l} days`, points: h });
  }
  const m = u.slice(-3);
  let R = 0;
  if (m.length === 3 && m.every(Boolean)) {
    R = 15;
  } else {
    if (m.filter(Boolean).length >= 2) {
      R = 8;
    }
  }
  if (R > 0) {
    p.push({ label: "Recent payments trending late", points: R });
  }
  if (i + s >= 3) {
    p.push({ label: `${i + s} late/overdue payments`, points: 10 });
  }
  const v = Math.min(
    100,
    p.reduce((e, t) => e + t.points, 0),
  );
  return {
    score: v,
    tier: v >= 60 ? "HIGH" : v >= 30 ? "MEDIUM" : "LOW",
    factors: p,
    onTimeRate: d,
    duePaymentCount: r.length,
    overdueCount: s,
    overdueAmount: o / 100,
    maxDaysOverdue: l,
  };
}
