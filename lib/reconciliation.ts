// Reconstructed from the production build (module 161138).
function t(e) {
  const t = [];
  let a = "";
  let n = false;
  for (let r = 0; r < e.length; r++) {
    const i = e[r];
    if (n) {
      if (i === '"') {
        if (e[r + 1] === '"') {
          a += '"';
          r++;
        } else {
          n = false;
        }
      } else {
        a += i;
      }
    } else {
      if (i === '"') {
        n = true;
      } else {
        if (i === ",") {
          t.push(a);
          a = "";
        } else {
          a += i;
        }
      }
    }
  }
  t.push(a);
  return t.map((e) => e.trim());
}
const a = (e) => Math.round(100 * Math.abs(e));
const n = (e) => (e ?? "").trim().toLowerCase();
const r = { high: 0, medium: 1, low: 2 };
export function matchTransactions(e, t, i = {}) {
  const o = i.windowDays ?? 10;
  const s = [];
  for (let r of e) {
    for (let e of t) {
      let t;
      let i;
      if (a(r.amount) !== a(e.amount)) {
        continue;
      }
      const l = Math.round(Math.abs(r.date.getTime() - e.dueDate.getTime()) / 864e5);
      if (r.reference && n(r.reference) !== "" && n(e.note).includes(n(r.reference))) {
        t = "high";
        i = "amount and reference match";
      } else {
        if (l <= 3) {
          t = "high";
          i = `amount matches, within ${l}d of due date`;
        } else {
          if (l <= o) {
            t = "medium";
            i = `amount matches, within ${l}d of due date`;
          } else {
            t = "low";
            i = `amount matches but ${l}d from due date`;
          }
        }
      }
      s.push({ transactionId: r.id, paymentId: e.id, confidence: t, reason: i, daysApart: l });
    }
  }
  s.sort((e, t) => r[e.confidence] - r[t.confidence] || e.daysApart - t.daysApart);
  const l = new Set();
  const u = new Set();
  const d = [];
  for (let e of s) {
    if (!(l.has(e.transactionId) || u.has(e.paymentId))) {
      d.push(e);
      l.add(e.transactionId);
      u.add(e.paymentId);
    }
  }
  return {
    matches: d,
    unmatchedTransactionIds: e.filter((e) => !l.has(e.id)).map((e) => e.id),
    unmatchedPaymentIds: t.filter((e) => !u.has(e.id)).map((e) => e.id),
  };
}
export function parseBankCsv(e) {
  const a = e.split(/\r?\n/).filter((e) => e.trim() !== "");
  if (a.length < 2) {
    return [];
  }
  const n = t(a[0]).map((e) => e.toLowerCase());
  const r = (...e) => n.findIndex((t) => e.some((e) => t.includes(e)));
  const i = r("date");
  const o = r("description", "narrative", "details", "particular");
  const s = r("amount", "credit", "value");
  const l = r("reference", "ref", "cheque", "transaction id");
  if (i < 0 || s < 0) {
    throw Error("CSV must have a recognisable date and amount column");
  }
  const u = [];
  for (let e = 1; e < a.length; e++) {
    const n = t(a[e]);
    const r = (function (e) {
      const t = e.trim();
      if (/^\d{4}-\d{2}-\d{2}/.test(t)) {
        const e = new Date(t);
        return Number.isNaN(e.getTime()) ? null : e;
      }
      const a = t.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
      if (a) {
        const [, e, t, n] = a;
        const r = new Date(n.length === 2 ? 2e3 + Number(n) : Number(n), Number(t) - 1, Number(e));
        return Number.isNaN(r.getTime()) ? null : r;
      }
      const n = new Date(t);
      return Number.isNaN(n.getTime()) ? null : n;
    })(n[i] ?? "");
    const d = (function (e) {
      const t = /^\(.*\)$/.test(e.trim());
      const a = e.replace(/[^0-9.\-]/g, "");
      if (a === "" || a === "-" || a === ".") {
        return NaN;
      }
      const n = parseFloat(a);
      return t ? -Math.abs(n) : n;
    })(n[s] ?? "");
    if (!(!r || Number.isNaN(d))) {
      u.push({
        date: r,
        description: o >= 0 ? (n[o] ?? "") : "",
        amount: d,
        reference: (l >= 0 && n[l]?.trim()) || undefined,
      });
    }
  }
  return u;
}
