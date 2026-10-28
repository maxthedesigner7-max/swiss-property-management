"use client";
// Reconstructed from the production build (module 911363).
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utils";
function CA({ label, value, tone = "default", sub }) {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p
        className={`mt-1.5 text-2xl font-bold tracking-tight tabular-nums ${tone === "danger" ? "text-red-600 dark:text-red-400" : tone === "accent" ? "text-blue-600 dark:text-blue-400" : "text-zinc-900 dark:text-zinc-100"}`}
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">{sub}</p>}
    </div>
  );
}
const n = {
  HIGH: "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400",
  MEDIUM: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400",
  LOW: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400",
};
const d = {
  current: "bg-zinc-300 dark:bg-zinc-600",
  d1_30: "bg-blue-500",
  d31_60: "bg-amber-400",
  d61_90: "bg-orange-500",
  d90_plus: "bg-red-500",
};
export function CollectionsDashboard({ initialArrears, initialRisk } = {}) {
  const l = !!(initialArrears && initialRisk);
  const [c, o] = useState("arrears");
  const [x, m] = useState(initialArrears ?? null);
  const [b, h] = useState(initialRisk ?? null);
  const [u, CP] = useState(!l);
  const [g, j] = useState(null);
  useEffect(() => {
    if (l) {
      return;
    }
    let e = false;
    (async () => {
      try {
        const [t, r] = await Promise.all([
          fetch("/api/reports/arrears"),
          fetch("/api/reports/risk"),
        ]);
        if (!t.ok || !r.ok) {
          throw Error("Failed to load collections data");
        }
        const [s, a] = await Promise.all([t.json(), r.json()]);
        if (!e) {
          m(s);
          h(a);
        }
      } catch (t) {
        if (!e) {
          j(t instanceof Error ? t.message : "Something went wrong");
        }
      } finally {
        if (!e) {
          CP(false);
        }
      }
    })();
    return () => {
      e = true;
    };
  }, [l]);
  const z = x ? Math.max(1, ...x.buckets.map((e) => e.amount)) : 1;
  return (
    <div className="mx-auto w-full max-w-6xl p-6 text-zinc-900 dark:text-zinc-100">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Collections</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Who owes what, and who's most likely to fall behind.
        </p>
      </div>
      {u && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center text-sm text-zinc-500">
          Loading collections data…
        </div>
      )}
      {g && !u && (
        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-6 text-sm text-red-700 dark:text-red-400">
          {g}
        </div>
      )}
      {!u && !g && x && b && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <CA label="Total outstanding" value={formatCurrency(x.totalOutstanding)} tone="danger" />
            <CA label="Overdue payments" value={String(x.totalCount)} sub="across all tenants" />
            <CA
              label="High-risk tenants"
              value={String(b.summary.HIGH)}
              tone="danger"
              sub={`of ${b.total} active leases`}
            />
            <CA label="Medium risk" value={String(b.summary.MEDIUM)} tone="accent" />
          </div>
          <div className="mb-4 inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 p-1">
            {["arrears", "risk"].map((e) => (
              <button
                key={e}
                onClick={() => o(e)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${c === e ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
              >
                {e === "arrears" ? "Arrears aging" : "At-risk tenants"}
              </button>
            ))}
          </div>
          {c === "arrears" && (
            <div className="space-y-6">
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm">
                <h2 className="mb-4 text-sm font-semibold">Aging buckets</h2>
                <div className="space-y-3">
                  {x.buckets.map((e) => (
                    <div key={e.key} className="flex items-center gap-4">
                      <div className="w-24 shrink-0 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {e.label}
                      </div>
                      <div className="h-6 flex-1 overflow-hidden rounded bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className={`h-full rounded ${d[e.key] ?? "bg-zinc-400"}`}
                          style={{
                            width: `${Math.max(4 * (e.amount > 0), (e.amount / z) * 100)}%`,
                          }}
                        />
                      </div>
                      <div className="w-32 shrink-0 text-right text-sm font-semibold tabular-nums">
                        {formatCurrency(e.amount)}
                      </div>
                      <div className="w-10 shrink-0 text-right text-xs text-zinc-400 tabular-nums">
                        {e.count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                <div className="border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
                  <h2 className="text-sm font-semibold">Outstanding by tenant</h2>
                </div>
                {x.byTenant.length === 0 ? (
                  <p className="p-6 text-center text-sm text-zinc-500">
                    No outstanding balances. 🎉
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[480px] text-sm">
                      <thead>
                        <tr className="border-b border-zinc-100 text-left text-[11px] uppercase tracking-wider text-zinc-400 dark:border-zinc-800">
                          <th className="px-5 py-2.5 font-semibold">Tenant</th>
                          <th className="px-5 py-2.5 text-right font-semibold">Outstanding</th>
                          <th className="px-5 py-2.5 text-right font-semibold">Payments</th>
                          <th className="px-5 py-2.5 text-right font-semibold">Oldest</th>
                        </tr>
                      </thead>
                      <tbody>
                        {x.byTenant.map((e) => (
                          <tr
                            key={e.tenantId}
                            className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50 dark:border-zinc-800/60 dark:hover:bg-zinc-800/40"
                          >
                            <td className="px-5 py-3 font-medium">{e.tenantName}</td>
                            <td className="px-5 py-3 text-right font-semibold tabular-nums text-red-600 dark:text-red-400">
                              {formatCurrency(e.amount)}
                            </td>
                            <td className="px-5 py-3 text-right tabular-nums text-zinc-500">
                              {e.count}
                            </td>
                            <td className="px-5 py-3 text-right tabular-nums text-zinc-500">
                              {e.oldestDaysOverdue}d
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
          {c === "risk" && (
            <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
              <div className="border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
                <h2 className="text-sm font-semibold">Tenants ranked by payment risk</h2>
              </div>
              {b.data.length === 0 ? (
                <p className="p-6 text-center text-sm text-zinc-500">No active leases to score.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead>
                      <tr className="border-b border-zinc-100 text-left text-[11px] uppercase tracking-wider text-zinc-400 dark:border-zinc-800">
                        <th className="px-5 py-2.5 font-semibold">Tenant</th>
                        <th className="px-5 py-2.5 font-semibold">Property / Unit</th>
                        <th className="px-5 py-2.5 text-center font-semibold">Risk</th>
                        <th className="px-5 py-2.5 font-semibold">Why</th>
                        <th className="px-5 py-2.5 text-right font-semibold">Overdue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {b.data.map((e) => (
                        <tr
                          key={e.leaseId}
                          className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50 dark:border-zinc-800/60 dark:hover:bg-zinc-800/40"
                        >
                          <td className="px-5 py-3 font-medium">{e.tenant.name}</td>
                          <td className="px-5 py-3 text-zinc-500">
                            {e.property}{" "}
                            <span className="text-zinc-400">
                              {"· "}
                              {e.unitNumber}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center justify-center gap-2">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${n[e.tier]}`}
                              >
                                {e.tier}
                              </span>
                              <span className="text-xs font-semibold tabular-nums text-zinc-500">
                                {e.score}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-xs text-zinc-500">
                            {e.factors[0]?.label ?? "—"}
                          </td>
                          <td className="px-5 py-3 text-right font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
                            {e.overdueAmount > 0 ? formatCurrency(e.overdueAmount) : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
