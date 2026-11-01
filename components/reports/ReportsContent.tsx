"use client";
// Reconstructed from the production build (module 510444).
import {
  ArrowsClockwise,
  ChartBar,
  CircleNotch,
  DownloadSimple,
  Play,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
const m = [
  { value: "payments", label: "Payments", icon: "💳" },
  { value: "leases", label: "Leases", icon: "📄" },
  { value: "expenses", label: "Expenses", icon: "💸" },
  { value: "maintenance", label: "Maintenance", icon: "🔧" },
  { value: "tenants", label: "Tenants", icon: "👥" },
  { value: "properties", label: "Properties", icon: "🏢" },
];
const x = [
  { value: "none", label: "No grouping (rows)" },
  { value: "month", label: "Group by month" },
  { value: "property", label: "Group by property" },
  { value: "category", label: "Group by category" },
  { value: "status", label: "Group by status" },
];
const u = {
  payments: ["PAID", "PENDING", "OVERDUE", "CANCELLED"],
  leases: ["ACTIVE", "EXPIRED", "TERMINATED"],
  expenses: [],
  maintenance: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"],
  tenants: [],
  properties: [],
};
function CP() {
  const [e, i] = useState("payments");
  const [d, CP] = useState("none");
  const [h, b] = useState("");
  const [g, f] = useState("");
  const [j, v] = useState("");
  const [N, k] = useState(100);
  const [z, y] = useState(false);
  const [w, E] = useState([]);
  const [C, A] = useState([]);
  const [V, L] = useState(0);
  const [M, S] = useState(false);
  const Z = async () => {
    y(true);
    S(false);
    const t = await fetch("/api/reports/builder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: e,
        filters: { ...(h && { from: h }), ...(g && { to: g }), ...(j && { status: j }) },
        groupBy: d,
        limit: N,
      }),
    });
    if (t.ok) {
      const e = await t.json();
      E(e.columns);
      A(e.rows);
      L(e.total);
    }
    S(true);
    y(false);
  };
  const F = u[e];
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm p-5">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
          <ChartBar className="w-4 h-4 text-zinc-500" />
          Build Report
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              Data Source
            </label>
            <div className="grid grid-cols-3 gap-1">
              {m.map((a) => (
                <button
                  key={a.value}
                  onClick={() => {
                    i(a.value);
                    v("");
                    CP("none");
                  }}
                  className={`flex flex-col items-center gap-0.5 p-2 rounded-lg border text-xs font-medium transition-colors ${e === a.value ? "border-brand-500 bg-brand-50 dark:bg-brand-950/30 text-brand-700 dark:text-brand-400" : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
                >
                  <span className="text-base">{a.icon}</span>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="reports-content-group-by" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              Group By
            </label>
            <select id="reports-content-group-by"
              value={d}
              onChange={(e) => CP(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-2 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {x.map((e) => (
                <option key={e.value} value={e.value}>
                  {e.label}
                </option>
              ))}
            </select>
            <div className="mt-3 space-y-2">
              {F.length > 0 && (
                <div>
                  <label htmlFor="reports-content-status" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    Status
                  </label>
                  <select id="reports-content-status"
                    value={j}
                    onChange={(e) => v(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">All statuses</option>
                    {F.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <label htmlFor="reports-content-date-from" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Date From
              </label>
              <input id="reports-content-date-from"
                type="date"
                value={h}
                onChange={(e) => b(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label htmlFor="reports-content-date-to" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Date To
              </label>
              <input id="reports-content-date-to"
                type="date"
                value={g}
                onChange={(e) => f(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label htmlFor="reports-content-row-limit" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Row Limit
              </label>
              <input id="reports-content-row-limit"
                type="number"
                value={N}
                min={10}
                max={500}
                onChange={(e) => k(parseInt(e.target.value) || 100)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>
        <div className="flex gap-2 mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
          <Button onClick={Z} disabled={z} className="gap-2">
            {z ? <CircleNotch className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {z ? "Running…" : "Run Report"}
          </Button>
          {M && C.length > 0 && (
            <>
              <Button variant="outline" size="sm" onClick={Z} className="gap-1.5">
                <ArrowsClockwise className="w-3.5 h-3.5" />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  let e;
                  let t;
                  e = new Blob(
                    [
                      [
                        w.join(","),
                        ...C.map((e) =>
                          w
                            .map((t) => {
                              let a;
                              return (a = String(e[t] ?? "")).includes(",") ||
                                a.includes('"') ||
                                a.includes("\n")
                                ? `"${a.replace(/"/g, '""')}"`
                                : a;
                            })
                            .join(","),
                        ),
                      ].join("\n"),
                    ],
                    { type: "text/csv" },
                  );
                  return void (((t = document.createElement("a")).href = URL.createObjectURL(e)),
                  (t.download = `report-${Date.now()}.csv`),
                  t.click(),
                  URL.revokeObjectURL(t.href));
                }}
                className="gap-1.5"
              >
                <DownloadSimple className="w-3.5 h-3.5" />
                Export CSV
              </Button>
            </>
          )}
        </div>
      </div>
      {M && (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
          {C.length === 0 ? (
            <div className="py-16 text-center text-zinc-400 dark:text-zinc-500">
              <ChartBar className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No data found for the selected criteria.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {V}
                  {" rows"}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800">
                      {w.map((e) => (
                        <th
                          key={e}
                          className="px-3 py-2.5 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400 whitespace-nowrap"
                        >
                          {e}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {C.map((e, a) => (
                      <tr
                        key={a}
                        className="border-b border-zinc-50 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors"
                      >
                        {w.map((a) => (
                          <td
                            key={a}
                            className="px-3 py-2 text-zinc-700 dark:text-zinc-300 whitespace-nowrap text-xs"
                          >
                            {e[a] ?? "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
const f = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];
const j = new Date().getFullYear();
const v = [j - 2, j - 1, j, j + 1, j + 2];
export function ReportsContent() {
  const [e, i] = useState("standard");
  const [d, o] = useState([]);
  const [m, x] = useState("all");
  const [u, N] = useState(String(new Date().getMonth() + 1));
  const [k, z] = useState(String(j));
  const [y, w] = useState(null);
  const [E, C] = useState(false);
  const [A, V] = useState(false);
  const [L, M] = useState(null);
  function S() {
    const e = new URLSearchParams();
    e.set("propertyId", m);
    e.set("month", u);
    e.set("year", k);
    return e.toString();
  }
  useEffect(() => {
    !(async function () {
      try {
        const e = await fetch("/api/properties");
        const t = await e.json();
        o(Array.isArray(t) ? t : []);
      } catch {
        o([]);
      }
    })();
  }, []);
  const Z = async () => {
    C(true);
    M(null);
    try {
      const e = await fetch(`/api/reports/summary?${S()}`);
      if (!e.ok) {
        throw Error("Failed to load report");
      }
      const t = await e.json();
      w(t);
    } catch {
      M("Failed to load report. Please try again.");
    } finally {
      C(false);
    }
  };
  const F = async () => {
    V(true);
    try {
      const e = await fetch(`/api/reports/pdf?${S()}`);
      if (!e.ok) {
        throw Error("Failed to generate PDF");
      }
      const t = await e.blob();
      const a = URL.createObjectURL(t);
      const r = document.createElement("a");
      r.href = a;
      r.download = `report-${k}-${u.padStart(2, "0")}.pdf`;
      document.body.appendChild(r);
      r.click();
      r.remove();
      URL.revokeObjectURL(a);
    } catch {
      alert("Failed to download PDF. Please try again.");
    } finally {
      V(false);
    }
  };
  const R = y?.properties.reduce((e, t) => e + t.totalUnits, 0) ?? 0;
  const H = y?.properties.reduce((e, t) => e + t.occupiedUnits, 0) ?? 0;
  const P = R > 0 ? Math.round((H / R) * 100) : 0;
  return (
    <div className="flex-1 p-6 space-y-6 max-w-6xl">
      <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl p-1 w-fit">
        {[
          { id: "standard", label: "📊 Standard Reports" },
          { id: "builder", label: "🔧 Report Builder" },
        ].map((a) => (
          <button
            key={a.id}
            onClick={() => i(a.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${e === a.id ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"}`}
          >
            {a.label}
          </button>
        ))}
      </div>
      {e === "builder" ? (
        <CP />
      ) : (
        <>
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <ChartBar className="w-6 h-6 text-brand-600 dark:text-brand-400" />
              Reports
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Generate monthly property performance reports and export as PDF.
            </p>
          </div>
          <Card>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-end gap-4">
                <div className="flex flex-col gap-1.5 min-w-[200px]">
                  <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Property
                  </label>
                  <Select value={m} onValueChange={x}>
                    <SelectTrigger aria-label="Property">
                      <SelectValue placeholder="All Properties" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Properties</SelectItem>
                      {d.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5 min-w-[140px]">
                  <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Month
                  </label>
                  <Select value={u} onValueChange={N}>
                    <SelectTrigger aria-label="Month">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {f.map((e) => (
                        <SelectItem key={e.value} value={e.value}>
                          {e.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5 min-w-[110px]">
                  <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Year
                  </label>
                  <Select value={k} onValueChange={z}>
                    <SelectTrigger aria-label="Year">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {v.map((e) => (
                        <SelectItem key={e} value={String(e)}>
                          {e}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 mt-auto">
                  <Button onClick={Z} disabled={E}>
                    {E ? (
                      <>
                        <CircleNotch className="w-4 h-4 animate-spin" />
                        {" Loading..."}
                      </>
                    ) : (
                      <>
                        <ArrowsClockwise className="w-4 h-4" />
                        {" Load Report"}
                      </>
                    )}
                  </Button>
                  {y && (
                    <Button variant="outline" onClick={F} disabled={A}>
                      {A ? (
                        <>
                          <CircleNotch className="w-4 h-4 animate-spin" />
                          {" Generating..."}
                        </>
                      ) : (
                        <>
                          <DownloadSimple className="w-4 h-4" />
                          {" Download PDF"}
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
              {L && (
                <p className="mt-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-md px-3 py-2">
                  {L}
                </p>
              )}
            </CardContent>
          </Card>
          {y && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                      Occupancy Rate
                    </p>
                    <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{P}%</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {H}
                      {" / "}
                      {R}
                      {" units occupied"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                      Revenue Collected
                    </p>
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(y.revenue.collected)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {"of "}
                      {formatCurrency(y.revenue.expected)}
                      {" expected"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                      Outstanding
                    </p>
                    <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                      {formatCurrency(y.revenue.outstanding)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {y.payments.length}
                      {" overdue payment"}
                      {y.payments.length !== 1 ? "s" : ""}
                    </p>
                  </CardContent>
                </Card>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Maintenance Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 text-center">
                      <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">
                        {y.maintenance.open}
                      </p>
                      <p className="text-xs font-medium text-amber-600 dark:text-amber-500 mt-1">
                        Open
                      </p>
                    </div>
                    <div className="rounded-lg bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 p-4 text-center">
                      <p className="text-2xl font-bold text-brand-700 dark:text-brand-400">
                        {y.maintenance.inProgress}
                      </p>
                      <p className="text-xs font-medium text-brand-600 dark:text-brand-500 mt-1">
                        In Progress
                      </p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 text-center">
                      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                        {y.maintenance.resolved}
                      </p>
                      <p className="text-xs font-medium text-emerald-600 dark:text-emerald-500 mt-1">
                        Resolved
                      </p>
                    </div>
                    <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-4 text-center">
                      <p className="text-2xl font-bold text-zinc-700 dark:text-zinc-300">
                        {y.maintenance.closed}
                      </p>
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">
                        Closed
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              {y.payments.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base text-red-600 dark:text-red-400">
                      Overdue Payments ({y.payments.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-zinc-200 dark:border-zinc-800">
                            <th className="text-left py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Tenant
                            </th>
                            <th className="text-left py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Unit
                            </th>
                            <th className="text-left py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Property
                            </th>
                            <th className="text-right py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Amount
                            </th>
                            <th className="text-center py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Days Overdue
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {y.payments.map((e, a) => (
                            <tr
                              key={a}
                              className="border-b border-zinc-100 dark:border-zinc-800 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                            >
                              <td className="py-3 px-3 font-medium">{e.tenantName}</td>
                              <td className="py-3 px-3 text-zinc-600 dark:text-zinc-400">
                                {e.unitNumber}
                              </td>
                              <td className="py-3 px-3 text-zinc-600 dark:text-zinc-400">
                                {e.propertyName}
                              </td>
                              <td className="py-3 px-3 text-right font-semibold">
                                {formatCurrency(e.amount)}
                              </td>
                              <td className="py-3 px-3 text-center">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400">
                                  {e.daysOverdue}d
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
              {y.properties.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Property Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-zinc-200 dark:border-zinc-800">
                            <th className="text-left py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Property
                            </th>
                            <th className="text-center py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Total Units
                            </th>
                            <th className="text-center py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Occupied
                            </th>
                            <th className="text-center py-2 px-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                              Occupancy %
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {y.properties.map((e, a) => (
                            <tr
                              key={a}
                              className="border-b border-zinc-100 dark:border-zinc-800 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                            >
                              <td className="py-3 px-3 font-medium">{e.name}</td>
                              <td className="py-3 px-3 text-center">{e.totalUnits}</td>
                              <td className="py-3 px-3 text-center">{e.occupiedUnits}</td>
                              <td className="py-3 px-3 text-center">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${e.occupancyPct >= 80 ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400" : e.occupancyPct >= 50 ? "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400" : "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400"}`}
                                >
                                  {e.occupancyPct}%
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
          {!y && !E && (
            <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-400 dark:text-zinc-500">
              <ChartBar className="w-12 h-12 mb-4 opacity-30" />
              <p className="text-sm font-medium">
                Select a period and click "Load Report" to get started.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
