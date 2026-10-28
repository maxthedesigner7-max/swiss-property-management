"use client";
// Reconstructed from the production build (module 703224).
import {
  BookOpen,
  Books,
  Calendar,
  CaretDown,
  ChartBar,
  Check,
  CircleNotch,
  DownloadSimple,
  FileText,
  Notebook,
  Pencil,
  Plus,
  Receipt,
  Star,
  Trash,
  X,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categoriesForType } from "@/lib/maintenance-categories";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
const k = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function CZ() {
  const e = new Date().getFullYear();
  const [r, n] = useState(e);
  const [l, s] = useState("ALL");
  const [c, d] = useState([]);
  const [z, S] = useState(null);
  const [A, w] = useState(true);
  useEffect(() => {
    !(async function () {
      try {
        const e = await fetch("/api/properties");
        const t = await e.json();
        d(t);
      } catch {}
    })();
  }, []);
  const C = useCallback(async () => {
    w(true);
    const e = new URLSearchParams({ year: String(r) });
    if (l !== "ALL") {
      e.set("propertyId", l);
    }
    try {
      const t = await fetch(`/api/accounting/pl?${e}`);
      const a = await t.json();
      S(a);
    } catch {
    } finally {
      w(false);
    }
  }, [r, l]);
  useEffect(() => {
    !(async function () {
      await C();
    })();
  }, [C]);
  const L =
    z?.months.map((e) => ({
      name: k[e.month - 1],
      "Rent Income": e.rentIncome,
      "STR Income": e.strIncome,
      Expenses: e.expenses,
      "Net Profit": e.net,
    })) ?? [];
  const E = z?.months.reduce((e, t) => (!e || t.net > e.net ? t : e), null);
  const V = `/api/accounting/export?type=pl&year=${r}${l !== "ALL" ? `&propertyId=${l}` : ""}`;
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={String(r)} onValueChange={(e) => n(Number(e))}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[e + 1, e, e - 1, e - 2].map((e) => (
              <SelectItem key={e} value={String(e)}>
                {e}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={l} onValueChange={s}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="All Properties" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Properties</SelectItem>
            {c.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" asChild={true}>
          <a href={V} download={true}>
            <DownloadSimple className="w-4 h-4" />
            Export CSV
          </a>
        </Button>
      </div>
      {A ? (
        <div className="animate-pulse space-y-2">
          {[...Array(6)].map((e, a) => (
            <div key={a} className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded" />
          ))}
        </div>
      ) : z ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/40 p-4">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
                Rent Income
              </p>
              <p className="text-xl font-bold text-emerald-800 dark:text-emerald-300 mt-1">
                {formatCurrency(z.totals.rentIncome)}
              </p>
            </div>
            <div className="bg-violet-50 dark:bg-violet-950/20 rounded-xl border border-violet-100 dark:border-violet-900/40 p-4">
              <p className="text-xs font-medium text-violet-700 dark:text-violet-400 uppercase tracking-wide">
                STR Income
              </p>
              <p className="text-xl font-bold text-violet-800 dark:text-violet-300 mt-1">
                {formatCurrency(z.totals.strIncome)}
              </p>
              {z.totals.strFees > 0 && (
                <p className="text-[10px] text-violet-500 mt-0.5">
                  {"Fees paid: "}
                  {formatCurrency(z.totals.strFees)}
                </p>
              )}
            </div>
            <div className="bg-teal-50 dark:bg-teal-950/20 rounded-xl border border-teal-100 dark:border-teal-900/40 p-4">
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400 uppercase tracking-wide">
                Other Income
              </p>
              <p className="text-xl font-bold text-teal-800 dark:text-teal-300 mt-1">
                {formatCurrency(z.totals.otherIncome)}
              </p>
            </div>
            <div className="bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/40 p-4">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                Adjustments
              </p>
              <p className="text-xl font-bold text-amber-800 dark:text-amber-300 mt-1">
                −{formatCurrency(Math.abs(z.totals.adjustments))}
              </p>
            </div>
            <div className="bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/40 p-4">
              <p className="text-xs font-medium text-red-700 dark:text-red-400 uppercase tracking-wide">
                Total Expenses
              </p>
              <p className="text-xl font-bold text-red-800 dark:text-red-300 mt-1">
                {formatCurrency(z.totals.expenses)}
              </p>
            </div>
            <div
              className={cn(
                "rounded-xl border p-4",
                z.totals.net >= 0
                  ? "bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/40"
                  : "bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/40",
              )}
            >
              <div className="flex items-center justify-between gap-1 flex-wrap">
                <p
                  className={cn(
                    "text-xs font-medium uppercase tracking-wide",
                    z.totals.net >= 0
                      ? "text-blue-700 dark:text-blue-400"
                      : "text-red-700 dark:text-red-400",
                  )}
                >
                  Net Profit
                </p>
                {E && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 px-1.5 py-0.5 text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                    <Star className="w-2.5 h-2.5" /> {k[E.month - 1]}
                  </span>
                )}
              </div>
              <p
                className={cn(
                  "text-xl font-bold mt-1",
                  z.totals.net >= 0
                    ? "text-blue-800 dark:text-blue-300"
                    : "text-red-800 dark:text-red-300",
                )}
              >
                {formatCurrency(z.totals.net)}
              </p>
            </div>
          </div>
          <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-700">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700 sticky top-0">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                    Month
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                    Rent Income
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                    STR Income
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                    Other Income
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                    Adj.
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                    Total Income
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                    Expenses
                  </th>
                  <th className="text-right px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                    Net Profit
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {z.months.map((e, a) => {
                  const r = E?.month === e.month;
                  return (
                    <tr
                      key={e.month}
                      className={cn(
                        "hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors",
                        a % 2 == 1 && "bg-zinc-50/60 dark:bg-zinc-800/30",
                        r && "ring-1 ring-inset ring-amber-200 dark:ring-amber-800",
                      )}
                    >
                      <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                        {k[e.month - 1]}
                        {r && <Star className="w-3 h-3 text-amber-500" />}
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-700 dark:text-emerald-400">
                        {e.rentIncome > 0 ? (
                          formatCurrency(e.rentIncome)
                        ) : (
                          <span className="text-zinc-300 dark:text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-violet-700 dark:text-violet-400">
                        {e.strIncome > 0 ? (
                          <span title={`Platform fees: ${formatCurrency(e.strFees)}`}>
                            {formatCurrency(e.strIncome)}
                          </span>
                        ) : (
                          <span className="text-zinc-300 dark:text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-teal-700 dark:text-teal-400">
                        {e.otherIncome > 0 ? (
                          formatCurrency(e.otherIncome)
                        ) : (
                          <span className="text-zinc-300 dark:text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-amber-700 dark:text-amber-400">
                        {e.adjustments !== 0 ? (
                          `−${formatCurrency(Math.abs(e.adjustments))}`
                        ) : (
                          <span className="text-zinc-300 dark:text-zinc-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-700 dark:text-emerald-400 font-medium">
                        {formatCurrency(e.income)}
                      </td>
                      <td className="px-4 py-3 text-right text-red-600 dark:text-red-400">
                        {e.expenses > 0 ? (
                          formatCurrency(e.expenses)
                        ) : (
                          <span className="text-zinc-300 dark:text-zinc-600">—</span>
                        )}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3 text-right font-semibold",
                          e.net >= 0
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-red-600 dark:text-red-400",
                        )}
                      >
                        {formatCurrency(e.net)}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-zinc-100 dark:bg-zinc-800 font-semibold border-t-2 border-zinc-300 dark:border-zinc-600">
                  <td className="px-4 py-3">Total</td>
                  <td className="px-4 py-3 text-right text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(z.totals.rentIncome)}
                  </td>
                  <td className="px-4 py-3 text-right text-violet-700 dark:text-violet-400">
                    {formatCurrency(z.totals.strIncome)}
                  </td>
                  <td className="px-4 py-3 text-right text-teal-700 dark:text-teal-400">
                    {formatCurrency(z.totals.otherIncome)}
                  </td>
                  <td className="px-4 py-3 text-right text-amber-700 dark:text-amber-400">
                    {z.totals.adjustments !== 0
                      ? `−${formatCurrency(Math.abs(z.totals.adjustments))}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(z.totals.income)}
                  </td>
                  <td className="px-4 py-3 text-right text-red-600 dark:text-red-400">
                    {formatCurrency(z.totals.expenses)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 text-right",
                      z.totals.net >= 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400",
                    )}
                  >
                    {formatCurrency(z.totals.net)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-700 p-6">
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
              {"Income vs Expenses vs Net Profit — "}
              {r}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={L} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#71717a" }} />
                <YAxis
                  tick={{ fontSize: 12, fill: "#71717a" }}
                  tickFormatter={(e) => `AED ${(e / 1e3).toFixed(0)}k`}
                />
                <Tooltip formatter={(e) => (e != null ? formatCurrency(Number(e)) : "—")} />
                <Legend />
                <Bar dataKey="Rent Income" fill="#10b981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="STR Income" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Expenses" fill="#ef4444" radius={[3, 3, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="Net Profit"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">No data available.</p>
      )}
    </div>
  );
}
const C = {
  INCOME: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  EXPENSE: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  ADJUSTMENT: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};
const L = {
  INCOME: "border-l-emerald-400",
  EXPENSE: "border-l-red-400",
  ADJUSTMENT: "border-l-amber-400",
};
const E = {
  INCOME: "text-emerald-700 dark:text-emerald-400",
  EXPENSE: "text-red-600 dark:text-red-400",
  ADJUSTMENT: "text-amber-700 dark:text-amber-400",
};
const V = { INCOME: "+", EXPENSE: "-", ADJUSTMENT: "±" };
const Z = [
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
function H() {
  const e = new Date().getFullYear();
  const [r, n] = useState(e);
  const [l, s] = useState("ALL");
  const [c, d] = useState("");
  const [m, CP] = useState("");
  const [u, g] = useState("ALL");
  const [j, b] = useState([]);
  const [f, N] = useState(null);
  const [y, v] = useState(true);
  const k = !!(c && m);
  const z = useCallback(() => {
    const e = new URLSearchParams();
    if (k) {
      e.set("from", c);
      e.set("to", m);
    } else {
      e.set("year", String(r));
      if (l !== "ALL") {
        e.set("month", l);
      }
    }
    if (u !== "ALL") {
      e.set("propertyId", u);
    }
    return e;
  }, [k, c, m, r, l, u]);
  useEffect(() => {
    !(async function () {
      try {
        const e = await fetch("/api/properties");
        const t = await e.json();
        b(t);
      } catch {}
    })();
  }, []);
  const H = useCallback(async () => {
    v(true);
    try {
      const e = await fetch(`/api/accounting/ledger?${z()}`);
      const t = await e.json();
      N(t);
    } catch {
    } finally {
      v(false);
    }
  }, [z]);
  useEffect(() => {
    !(async function () {
      await H();
    })();
  }, [H]);
  const { from, to } = (() => {
    if (k) {
      return { from: c, to: m };
    }
    if (l !== "ALL") {
      const e = Number(l);
      const t = new Date(r, e, 0).getDate();
      const a = String(e).padStart(2, "0");
      return { from: `${r}-${a}-01`, to: `${r}-${a}-${String(t).padStart(2, "0")}` };
    }
    return { from: `${r}-01-01`, to: `${r}-12-31` };
  })();
  const T = new URLSearchParams({ format: "csv", from: from, to: to });
  if (u !== "ALL") {
    T.set("propertyId", u);
  }
  const D = `/api/accounting/export?${T}`;
  const F = k
    ? `${formatDate(c)} – ${formatDate(m)}`
    : l !== "ALL"
      ? `${Z[Number(l) - 1]} ${r}`
      : `Full Year ${r}`;
  return (
    <div className="space-y-6">
      <div className="flex items-end gap-3 flex-wrap">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Year</Label>
          <Select value={String(r)} onValueChange={(e) => n(Number(e))} disabled={k}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[e + 1, e, e - 1, e - 2].map((e) => (
                <SelectItem key={e} value={String(e)}>
                  {e}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Month</Label>
          <Select value={l} onValueChange={s} disabled={k}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Year</SelectItem>
              {Z.map((e, a) => (
                <SelectItem key={a} value={String(a + 1)}>
                  {e}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">From</Label>
          <Input type="date" value={c} onChange={(e) => d(e.target.value)} className="w-40" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">To</Label>
          <Input type="date" value={m} onChange={(e) => CP(e.target.value)} className="w-40" />
        </div>
        {(c || m) && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => {
              d("");
              CP("");
            }}
          >
            <X className="w-4 h-4" />
            {" Clear range"}
          </Button>
        )}
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Property</Label>
          <Select value={u} onValueChange={g}>
            <SelectTrigger className="w-52">
              <SelectValue placeholder="All Properties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Properties</SelectItem>
              {j.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" asChild={true} className="mb-0.5">
          <a href={D} download={true}>
            <DownloadSimple className="w-4 h-4" />
            Export CSV
          </a>
        </Button>
      </div>
      {k && (
        <p className="text-xs text-muted-foreground -mt-3">
          Showing a custom date range — year & month selectors are paused. Clear the range to use
          them again.
        </p>
      )}
      {f?.summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-zinc-200 bg-white dark:bg-zinc-900 dark:border-zinc-700 p-4">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
              Period
            </p>
            <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-1">{F}</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
              {f.summary.count}
              {" entr"}
              {f.summary.count === 1 ? "y" : "ies"}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/40 p-4">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
              Total Income
            </p>
            <p className="text-xl font-bold text-emerald-800 dark:text-emerald-300 mt-1">
              {formatCurrency(f.summary.totalIncome)}
            </p>
          </div>
          <div className="rounded-xl border border-red-100 bg-red-50 dark:bg-red-950/20 dark:border-red-900/40 p-4">
            <p className="text-xs font-medium text-red-700 dark:text-red-400 uppercase tracking-wide">
              Total Expenses
            </p>
            <p className="text-xl font-bold text-red-800 dark:text-red-300 mt-1">
              {formatCurrency(f.summary.totalExpenses)}
            </p>
          </div>
          <div
            className={cn(
              "rounded-xl border p-4",
              f.summary.net >= 0
                ? "border-blue-100 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-900/40"
                : "border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/40",
            )}
          >
            <p
              className={cn(
                "text-xs font-medium uppercase tracking-wide",
                f.summary.net >= 0
                  ? "text-blue-700 dark:text-blue-400"
                  : "text-red-700 dark:text-red-400",
              )}
            >
              {"Net "}
              {f.summary.net >= 0 ? "Profit" : "Loss"}
            </p>
            <p
              className={cn(
                "text-xl font-bold mt-1",
                f.summary.net >= 0
                  ? "text-blue-800 dark:text-blue-300"
                  : "text-red-800 dark:text-red-300",
              )}
            >
              {formatCurrency(f.summary.net)}
            </p>
          </div>
        </div>
      )}
      {y ? (
        <div className="animate-pulse space-y-2">
          {[...Array(8)].map((e, a) => (
            <div key={a} className="h-12 bg-zinc-200 dark:bg-zinc-800 rounded" />
          ))}
        </div>
      ) : f && f.entries.length !== 0 ? (
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-10">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Date
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Type
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Description
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Reference
                </th>
                <th className="text-right px-4 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Amount
                </th>
                <th className="text-right px-4 py-3 font-medium text-blue-600 dark:text-blue-400">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {f.entries.map((e) => (
                <tr
                  key={`${e.id}-${e.type}`}
                  className={cn(
                    "hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors border-l-4",
                    L[e.type],
                  )}
                >
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    {formatDate(e.date)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                        C[e.type],
                      )}
                    >
                      {e.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300 max-w-xs truncate">
                    {e.description}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 font-mono text-xs">
                    {e.reference}
                  </td>
                  <td className={cn("px-4 py-3 text-right font-medium", E[e.type])}>
                    {V[e.type]}
                    {formatCurrency(e.amount)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 text-right font-semibold bg-blue-50 dark:bg-blue-950/20",
                      e.balance >= 0
                        ? "text-blue-700 dark:text-blue-400"
                        : "text-red-600 dark:text-red-400",
                    )}
                  >
                    {formatCurrency(e.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-zinc-500 dark:text-zinc-400 text-sm text-center py-12">
          No transactions found for this period.
        </p>
      )}
    </div>
  );
}
const _X = {
  INCOME: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  EXPENSE: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  ADJUSTMENT: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};
const Y = [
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
function G() {
  return {
    date: new Date().toISOString().split("T")[0],
    type: "INCOME",
    category: "",
    description: "",
    amount: "",
    vatAmount: "",
    vendor: "",
    billedToName: "",
    propertyId: "",
    reference: "",
    notes: "",
    generateInvoice: false,
  };
}
function K() {
  const e = new Date().getFullYear();
  const [r, n] = useState(e);
  const [l, s] = useState("ALL");
  const [c, d] = useState("");
  const [m, CP] = useState("");
  const [u, g] = useState("ALL");
  const [j, b] = useState([]);
  const [f, N] = useState([]);
  const [y, v] = useState(true);
  const [k, z] = useState(false);
  const [C, L] = useState(null);
  const [E, V] = useState(G());
  const [Z, H] = useState(false);
  const [I, F] = useState(null);
  const [K, q] = useState("ALL");
  const [_, Q] = useState({ open: false, message: "", onConfirm: () => {} });
  useEffect(() => {
    fetch("/api/properties")
      .then((e) => e.json())
      .then((e) => b(e))
      .catch(() => {});
  }, []);
  const W = !!(c && m);
  const ee = useCallback(() => {
    const e = new URLSearchParams();
    if (W) {
      e.set("from", c);
      e.set("to", m);
    } else {
      e.set("year", String(r));
      if (l !== "ALL") {
        e.set("month", l);
      }
    }
    if (u !== "ALL") {
      e.set("propertyId", u);
    }
    return e;
  }, [W, c, m, r, l, u]);
  const et = useCallback(async () => {
    v(true);
    try {
      const e = await fetch(`/api/accounting/journal?${ee()}`);
      const t = await e.json();
      N(Array.isArray(t) ? t : []);
    } catch {
      N([]);
    } finally {
      v(false);
    }
  }, [ee]);
  useEffect(() => {
    et();
  }, [et]);
  const ea = () => {
    L(null);
    V(G());
    F(null);
    z(true);
  };
  const er = async (e = false) => {
    H(true);
    F(null);
    const t = {
      date: E.date,
      type: E.type,
      category: E.category,
      description: E.description.trim(),
      amount: parseFloat(E.amount),
      vatAmount: E.vatAmount ? parseFloat(E.vatAmount) : null,
      vendor: E.vendor.trim() || null,
      billedToName: E.billedToName.trim() || null,
      propertyId: E.propertyId || null,
      reference: E.reference.trim() || null,
      notes: E.notes.trim() || null,
      ...(!C ? { confirmDuplicate: e, generateInvoice: E.generateInvoice } : {}),
    };
    try {
      const e = C ? `/api/accounting/journal/${C.id}` : "/api/accounting/journal";
      const a = C ? "PATCH" : "POST";
      const r = await fetch(e, {
        method: a,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(t),
      });
      if (r.status === 409 && !C) {
        const e = await r.json().catch(() => null);
        if (e?.duplicate) {
          const t = new Date(e.match.createdAt).toLocaleString();
          Q({
            open: true,
            title: "Possible Duplicate Entry",
            message: `A very similar entry already exists: "${e.match.description}", added ${t}. Save this one anyway?`,
            confirmLabel: "Save Anyway",
            variant: "default",
            onConfirm: () => er(true),
          });
          return;
        }
      }
      if (!r.ok) {
        throw Error("Failed to save");
      }
      z(false);
      await et();
    } catch {
      F("Failed to save. Please try again.");
    } finally {
      H(false);
    }
  };
  const en = K === "ALL" ? f : f.filter((e) => e.type === K);
  const el = f.filter((e) => e.type === "INCOME").reduce((e, t) => e + Number(t.amount), 0);
  const es = f.filter((e) => e.type === "EXPENSE").reduce((e, t) => e + Number(t.amount), 0);
  const ec = f.filter((e) => e.type === "ADJUSTMENT").reduce((e, t) => e + Number(t.amount), 0);
  const { from, to } = (() => {
    if (W) {
      return { from: c, to: m };
    }
    if (l !== "ALL") {
      const e = Number(l);
      const t = new Date(r, e, 0).getDate();
      const a = String(e).padStart(2, "0");
      return { from: `${r}-${a}-01`, to: `${r}-${a}-${String(t).padStart(2, "0")}` };
    }
    return { from: `${r}-01-01`, to: `${r}-12-31` };
  })();
  const eo = new URLSearchParams({ format: "journal", from: from, to: to });
  if (u !== "ALL") {
    eo.set("propertyId", u);
  }
  const em = `/api/accounting/export?${eo}`;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-end gap-2 flex-wrap">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Year</Label>
            <Select value={String(r)} onValueChange={(e) => n(Number(e))} disabled={W}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[e + 1, e, e - 1, e - 2].map((e) => (
                  <SelectItem key={e} value={String(e)}>
                    {e}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Month</Label>
            <Select value={l} onValueChange={s} disabled={W}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Year</SelectItem>
                {Y.map((e, a) => (
                  <SelectItem key={a} value={String(a + 1)}>
                    {e}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">From</Label>
            <Input type="date" value={c} onChange={(e) => d(e.target.value)} className="w-36" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">To</Label>
            <Input type="date" value={m} onChange={(e) => CP(e.target.value)} className="w-36" />
          </div>
          {(c || m) && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => {
                d("");
                CP("");
              }}
            >
              <X className="w-4 h-4" />
              {" Clear"}
            </Button>
          )}
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Property</Label>
            <Select value={u} onValueChange={g}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Properties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Properties</SelectItem>
                {j.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Type</Label>
            <Select value={K} onValueChange={(e) => q(e)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All types</SelectItem>
                <SelectItem value="INCOME">Income</SelectItem>
                <SelectItem value="EXPENSE">Expense</SelectItem>
                <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild={true}>
            <a href={em} download={true}>
              <DownloadSimple className="w-4 h-4" />
              {" Export CSV"}
            </a>
          </Button>
          <Button size="sm" onClick={ea}>
            <Plus className="w-4 h-4" />
            {" Add Entry"}
          </Button>
        </div>
      </div>
      {f.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900/40 p-4">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
              Manual Income
            </p>
            <p className="text-xl font-bold text-emerald-800 dark:text-emerald-300 mt-0.5">
              {formatCurrency(el)}
            </p>
          </div>
          <div className="rounded-xl border border-red-100 bg-red-50 dark:bg-red-950/20 dark:border-red-900/40 p-4">
            <p className="text-xs font-medium text-red-700 dark:text-red-400 uppercase tracking-wide">
              Manual Expenses
            </p>
            <p className="text-xl font-bold text-red-800 dark:text-red-300 mt-0.5">
              {formatCurrency(es)}
            </p>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/40 p-4">
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400 uppercase tracking-wide">
              Adjustments
            </p>
            <p className="text-xl font-bold text-amber-800 dark:text-amber-300 mt-0.5">
              {formatCurrency(ec)}
            </p>
          </div>
        </div>
      )}
      {y ? (
        <div className="animate-pulse space-y-2">
          {[undefined, undefined, undefined, undefined, undefined].map((e, a) => (
            <div key={a} className="h-14 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
          ))}
        </div>
      ) : en.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-14 h-14 text-zinc-200 dark:text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-600 dark:text-zinc-400 font-medium">No journal entries</p>
          <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-1">
            Add manual income, expenses, or adjustments to track them here.
          </p>
          <Button className="mt-4" size="sm" onClick={ea}>
            <Plus className="w-4 h-4" />
            {" Add First Entry"}
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Date
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Type
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Category
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Description
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Vendor
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Property
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Ref
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Document
                </th>
                <th className="text-right px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  Amount
                </th>
                <th className="text-right px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">
                  VAT
                </th>
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {en.map((e) => (
                <tr
                  key={e.id}
                  className="hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
                >
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                    {formatDate(e.date)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                        _X[e.type],
                      )}
                    >
                      {e.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{e.category}</td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300 max-w-xs truncate">
                    {e.description}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 text-xs">
                    {e.vendor ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 text-xs">
                    {e.property?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-400 dark:text-zinc-500 font-mono text-xs">
                    {e.reference ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {e.invoiceNumber ? (
                      <a
                        href={`/api/accounting/journal/${e.id}/pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 font-mono text-xs text-blue-700 dark:text-blue-400 font-medium hover:bg-blue-100 dark:hover:bg-blue-950/50"
                      >
                        <Receipt className="w-3 h-3" />
                        {e.invoiceNumber}
                      </a>
                    ) : (
                      <span className="text-zinc-300 dark:text-zinc-600 text-xs">—</span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 text-right font-semibold",
                      e.type === "INCOME"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : e.type === "EXPENSE"
                          ? "text-red-600 dark:text-red-400"
                          : "text-amber-700 dark:text-amber-400",
                    )}
                  >
                    {e.type === "INCOME" ? "+" : e.type === "EXPENSE" ? "−" : "±"}
                    {formatCurrency(Number(e.amount))}
                  </td>
                  <td className="px-4 py-3 text-right text-zinc-500 dark:text-zinc-400 text-xs">
                    {e.vatAmount ? formatCurrency(Number(e.vatAmount)) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200"
                        onClick={() => {
                          L(e);
                          V({
                            date: e.date.split("T")[0],
                            type: e.type,
                            category: e.category,
                            description: e.description,
                            amount: String(Number(e.amount)),
                            vatAmount: e.vatAmount != null ? String(Number(e.vatAmount)) : "",
                            vendor: e.vendor ?? "",
                            billedToName: e.billedToName ?? "",
                            propertyId: e.propertyId ?? "",
                            reference: e.reference ?? "",
                            notes: e.notes ?? "",
                            generateInvoice: false,
                          });
                          F(null);
                          z(true);
                        }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400"
                        onClick={() => {
                          var t;
                          t = e.id;
                          return void Q({
                            open: true,
                            message: "Delete this journal entry? This cannot be undone.",
                            onConfirm: async () => {
                              await fetch(`/api/accounting/journal/${t}`, { method: "DELETE" });
                              N((e) => e.filter((e) => e.id !== t));
                            },
                          });
                        }}
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialog open={k} onOpenChange={z}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{C ? "Edit Journal Entry" : "New Journal Entry"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={E.date}
                  onChange={(e) => V((t) => ({ ...t, date: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select
                  value={E.type}
                  onValueChange={(e) => V((t) => ({ ...t, type: e, category: "" }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INCOME">Income</SelectItem>
                    <SelectItem value="EXPENSE">Expense</SelectItem>
                    <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={E.category} onValueChange={(e) => V((t) => ({ ...t, category: e }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categoriesForType(E.type).map((e) => (
                    <SelectItem key={e} value={e}>
                      {e}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Input
                placeholder="e.g. Late fee for Unit 3B, June"
                value={E.description}
                onChange={(e) => V((t) => ({ ...t, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>
                  {"Vendor "}
                  <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
                </Label>
                <Input
                  placeholder="e.g. Al Ain Landscaping LLC"
                  value={E.vendor}
                  onChange={(e) => V((t) => ({ ...t, vendor: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>
                  {"Billed To "}
                  <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
                </Label>
                <Input
                  placeholder="Tenant or payer name"
                  value={E.billedToName}
                  onChange={(e) => V((t) => ({ ...t, billedToName: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Amount (AED)</Label>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  placeholder="0.00"
                  value={E.amount}
                  onChange={(e) => V((t) => ({ ...t, amount: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>
                  {"VAT Amount (AED) "}
                  <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
                </Label>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  placeholder="0.00"
                  value={E.vatAmount}
                  onChange={(e) => V((t) => ({ ...t, vatAmount: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>
                  {"Property "}
                  <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
                </Label>
                <Select
                  value={E.propertyId || "NONE"}
                  onValueChange={(e) => V((t) => ({ ...t, propertyId: e === "NONE" ? "" : e }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">None</SelectItem>
                    {j.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>
                  {"Reference "}
                  <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
                </Label>
                <Input
                  placeholder="Invoice #, cheque #\u2026"
                  value={E.reference}
                  onChange={(e) => V((t) => ({ ...t, reference: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>
                {"Notes "}
                <span className="text-zinc-400 dark:text-zinc-500 font-normal">optional</span>
              </Label>
              <Input
                placeholder="Internal notes\u2026"
                value={E.notes}
                onChange={(e) => V((t) => ({ ...t, notes: e.target.value }))}
              />
            </div>
            {!C && (
              <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={E.generateInvoice}
                  onChange={(e) => V((t) => ({ ...t, generateInvoice: e.target.checked }))}
                  className="rounded border-zinc-300 dark:border-zinc-600"
                />
                {"Generate a numbered "}
                {E.type === "EXPENSE" ? "bill" : "invoice"}
                {" document for this entry"}
              </label>
            )}
            {I && (
              <p className="text-sm text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-md px-3 py-2">
                {I}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => z(false)} disabled={Z}>
              <X className="w-4 h-4" />
              {" Cancel"}
            </Button>
            <Button
              onClick={() => {
                if (E.description.trim() && E.amount && E.category) {
                  er(false);
                } else {
                  F("Description, category and amount are required.");
                }
              }}
              disabled={Z}
            >
              {Z ? <CircleNotch className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {C ? "Save Changes" : "Add Entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={_.open}
        title={_.title}
        description={_.message}
        confirmLabel={_.confirmLabel}
        variant={_.variant}
        onConfirm={() => {
          Q((e) => ({ ...e, open: false }));
          _.onConfirm();
        }}
        onCancel={() => Q((e) => ({ ...e, open: false }))}
      />
    </div>
  );
}
function W({ year, propertyId }) {
  const [n, l] = useState(false);
  const s = useRef(null);
  useEffect(() => {
    function e(e) {
      if (s.current && !s.current.contains(e.target)) {
        l(false);
      }
    }
    document.addEventListener("mousedown", e);
    return () => document.removeEventListener("mousedown", e);
  }, []);
  const c = propertyId && propertyId !== "ALL" ? `&propertyId=${propertyId}` : "";
  const d = [
    {
      label: "P&L Summary (CSV)",
      icon: FileText,
      href: `/api/accounting/export?format=pl&year=${year}${c}`,
      download: `pl-${year}.csv`,
    },
    {
      label: "Transaction Ledger (CSV)",
      icon: FileText,
      href: `/api/accounting/export?format=csv&year=${year}${c}`,
      download: `ledger-${year}.csv`,
    },
    {
      label: "QuickBooks (IIF)",
      icon: BookOpen,
      href: `/api/accounting/export?format=quickbooks&year=${year}${c}`,
      download: `quickbooks-${year}.iif`,
      divider: true,
    },
    {
      label: "Xero Bank Statement (CSV)",
      icon: BookOpen,
      href: `/api/accounting/export?format=xero&year=${year}${c}`,
      download: `xero-${year}.csv`,
    },
  ];
  const i = [
    {
      label: "Subscribe: All Events",
      icon: Calendar,
      href: "/api/calendar?type=all&token=",
      copy: true,
      divider: true,
    },
    { label: "Subscribe: Leases", icon: Calendar, href: "/api/calendar?type=leases", copy: true },
    {
      label: "Subscribe: Maintenance",
      icon: Calendar,
      href: "/api/calendar?type=maintenance",
      copy: true,
    },
    {
      label: "Download Calendar (.ics)",
      icon: Calendar,
      href: "/api/calendar?type=all",
      download: "swiss-pm-calendar.ics",
    },
  ];
  return (
    <div ref={s} className="relative">
      <Button variant="outline" size="sm" onClick={() => l((e) => !e)} className="gap-2">
        <DownloadSimple className="w-4 h-4" />
        Export
        <CaretDown className={`w-3.5 h-3.5 transition-transform ${n ? "rotate-180" : ""}`} />
      </Button>
      {n && (
        <div className="absolute right-0 top-full mt-1 w-60 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="p-1.5">
            <p className="text-xs font-semibold text-zinc-400 px-3 py-1.5">Financial Export</p>
            {d.map((e, CA) => (
              <div key={CA}>
                {e.divider && (
                  <div className="border-t border-zinc-100 dark:border-zinc-800 my-1" />
                )}
                <a
                  href={e.href}
                  download={e.download}
                  onClick={() => l(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <e.icon className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                  {e.label}
                </a>
              </div>
            ))}
            <div className="border-t border-zinc-100 dark:border-zinc-800 my-1" />
            <p className="text-xs font-semibold text-zinc-400 px-3 py-1.5">Calendar Sync</p>
            {i.map((e, CA) => (
              <div key={CA}>
                {e.divider && (
                  <div className="border-t border-zinc-100 dark:border-zinc-800 my-1" />
                )}
                {e.copy ? (
                  <button
                    onClick={() => {
                      var t;
                      let a;
                      t = e.href;
                      a = `${window.location.origin}${t}`;
                      return void (navigator.clipboard.writeText(a).then(() =>
                        alert(`Calendar URL copied!

Paste into Google Calendar → "Other calendars" → "From URL":
${a}`),
                      ),
                      l(false));
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors w-full text-left"
                  >
                    <e.icon className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                    {e.label}
                  </button>
                ) : (
                  <a
                    href={e.href}
                    download={e.download}
                    onClick={() => l(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <e.icon className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                    {e.label}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
const ee = [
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
function CEt() {
  const e = new Date();
  const r = e.getFullYear();
  const [n, l] = useState(false);
  const [s, c] = useState(String(e.getMonth() + 1));
  const [d, i] = useState(String(r));
  const [o, m] = useState("ALL");
  const [CP, u] = useState([]);
  const [g, j] = useState(false);
  useEffect(() => {
    if (n && !(CP.length > 0)) {
      fetch("/api/properties")
        .then((e) => (e.ok ? e.json() : []))
        .then((e) => u(Array.isArray(e) ? e : (e?.data ?? [])))
        .catch(() => {});
    }
  }, [n, CP.length]);
  return (
    <>
      <Button variant="outline" size="sm" className="gap-2" onClick={() => l(true)}>
        <FileText className="w-4 h-4" />
        Monthly Report
      </Button>
      <Dialog open={n} onOpenChange={l}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Generate Monthly Report</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Download a financial statement (income, expenses, net profit & transactions) for a
              single month.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Month</Label>
                <Select value={s} onValueChange={c}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ee.map((e, a) => (
                      <SelectItem key={a} value={String(a + 1)}>
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Year</Label>
                <Select value={d} onValueChange={i}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[r + 1, r, r - 1, r - 2].map((e) => (
                      <SelectItem key={e} value={String(e)}>
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Property</Label>
              <Select value={o} onValueChange={m}>
                <SelectTrigger>
                  <SelectValue placeholder="All Properties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Properties</SelectItem>
                  {CP.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => l(false)} disabled={g}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                j(true);
                const e = new URLSearchParams({ year: d, month: s });
                if (o !== "ALL") {
                  e.set("propertyId", o);
                }
                window.open(`/api/accounting/monthly-report/pdf?${e.toString()}`, "_blank");
                setTimeout(() => {
                  j(false);
                  l(false);
                }, 1200);
              }}
              disabled={g}
            >
              {g ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Generating…"}
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  {" Generate PDF"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
const ea = [
  { id: "pl", label: "P&L Report", icon: ChartBar },
  { id: "journal", label: "Journal Entries", icon: Notebook },
  { id: "ledger", label: "General Ledger", icon: Books },
];
export function AccountingTabs() {
  const [e, r] = useState("pl");
  return (
    <div className="flex-1 p-6 space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 p-1">
          {ea.map((a) => {
            const CN = a.icon;
            return (
              <button
                key={a.id}
                onClick={() => r(a.id)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all",
                  e === a.id
                    ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200",
                )}
              >
                <CN className="w-4 h-4" weight="duotone" />
                {a.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <CEt />
          <W year={new Date().getFullYear()} />
        </div>
      </div>
      {e === "pl" && <CZ />}
      {e === "journal" && <K />}
      {e === "ledger" && <H />}
    </div>
  );
}
