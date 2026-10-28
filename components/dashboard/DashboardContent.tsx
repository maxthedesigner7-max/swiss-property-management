"use client";
// Reconstructed from the production build (module 454752).
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowUpRight,
  ArrowsClockwise,
  Buildings,
  CheckCircle,
  CreditCard,
  DoorOpen,
  DownloadSimple,
  FileText,
  House,
  Receipt,
  TrendUp,
  UserPlus,
  Warning,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Area,
  AreaChart,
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
import { AnimateIn } from "@/components/ui/animate-in";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { categoriesForType } from "@/lib/maintenance-categories";
import { cn, formatCurrency, formatCurrencyCompact, formatDate } from "@/lib/utils";
function CEK(e) {
  const { active, payload, label } = e;
  return active && payload && payload.length !== 0 ? (
    <div className="bg-white border border-zinc-200 rounded-lg px-3 py-2 shadow-md text-sm">
      <p className="font-semibold text-zinc-700 mb-1">{label}</p>
      <p className="text-blue-600">
        {"Occupancy: "}
        {payload[0].value}%
      </p>
    </div>
  ) : null;
}
function CEX({ data }) {
  const a = data.length - 1;
  const r = a >= 0 ? data[a] : null;
  return (
    <div className="relative" style={{ width: "100%", height: 280 }}>
      {r && (
        <div className="absolute right-1 top-0 z-10 rounded-lg border border-blue-100 dark:border-blue-900/30 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
          {"Now: "}
          {r.occupancyRate}%
        </div>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorOccupancy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#71717a" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: "#71717a" }}
            tickFormatter={(e) => `${e}%`}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip content={(e) => <CEK {...e} />} />
          <Area
            type="monotone"
            dataKey="occupancyRate"
            stroke="#2563eb"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorOccupancy)"
            dot={function (e) {
              const { cx, cy, index } = e;
              return cx == null || cy == null || index !== a ? null : (
                <circle
                  cx={cx}
                  cy={cy}
                  r={5.5}
                  className="fill-blue-600 dark:fill-blue-500 stroke-white dark:stroke-zinc-900"
                  strokeWidth={2.5}
                />
              );
            }}
            activeDot={{ r: 6, fill: "#2563eb", strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
const eJ = () => new Date().toISOString().slice(0, 10);
const eQ = () => {
  const e = new Date();
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-01`;
};
function CEq({ open, onClose, onSuccess }) {
  let i;
  let s;
  const [c, o] = useState([]);
  const [d, u] = useState("");
  const [m, x] = useState("");
  const [h, CP] = useState("PAID");
  const [b, g] = useState("");
  const [f, v] = useState(eQ());
  const [y, j] = useState(eJ());
  const [z, N] = useState("BANK_TRANSFER");
  const [w, A] = useState("");
  const [C, E] = useState(false);
  const [S, I] = useState("");
  const [P, L] = useState(false);
  function D() {
    u("");
    x("");
    CP("PAID");
    g("");
    v(eQ());
    j(eJ());
    N("BANK_TRANSFER");
    A("");
    I("");
    L(false);
  }
  async function M(e) {
    let t;
    e.preventDefault();
    if (!d) {
      return void I("Please select a tenant / lease.");
    }
    const a = parseFloat(m);
    if (isNaN(a) || a <= 0) {
      return void I("Enter a valid amount.");
    }
    if (h === "PARTIAL") {
      if (isNaN((t = parseFloat(b))) || t <= 0) {
        return void I("Enter how much was received, or choose Pending if nothing has been.");
      }
      if (t >= a) {
        return void I("That's the full amount — choose Paid instead of Partial.");
      }
    }
    E(true);
    I("");
    try {
      const e = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leaseId: d,
          amount: a,
          ...(undefined !== t ? { amountPaid: t } : {}),
          dueDate: f,
          paidDate: h === "PAID" || h === "PARTIAL" ? y : null,
          status: h,
          method: h === "PAID" || h === "PARTIAL" ? z : null,
          notes: w || null,
        }),
      });
      if (!e.ok) {
        const t = await e.json().catch(() => ({}));
        throw Error(t?.error ?? "Failed to save payment.");
      }
      L(true);
      onSuccess?.();
    } catch (e) {
      I(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      E(false);
    }
  }
  useEffect(() => {
    if (open) {
      fetch("/api/leases?status=ACTIVE")
        .then((e) => e.json())
        .then((e) => {
          const t = Array.isArray(e) ? e : (e.data ?? []);
          o(t);
          if (t.length === 1) {
            u(t[0].id);
            x(String(t[0].rentAmount));
          }
        })
        .catch(() => {});
    }
  }, [open]);
  useEffect(() => {
    if (!d) {
      return;
    }
    const e = c.find((e) => e.id === d);
    if (e) {
      x(String(e.rentAmount));
    }
  }, [d, c]);
  if (!open) {
    return null;
  }
  const O = c.find((e) => e.id === d);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => {
          D();
          onClose();
        }}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Record Payment
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                Manually log a rent payment
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              D();
              onClose();
            }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {P ? (
          <div className="flex flex-col items-center gap-3 px-6 py-10">
            <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
              <CheckCircle
                className="w-8 h-8 text-emerald-600 dark:text-emerald-400"
                weight="fill"
              />
            </div>
            <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Payment Recorded
            </p>
            {O && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center">
                {formatCurrency(parseFloat(m))}
                {" for "}
                {O.tenant.firstName} {O.tenant.lastName}
                {" — Unit "}
                {O.unit.unitNumber}
              </p>
            )}
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => {
                  D();
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                Record Another
              </button>
              <button
                onClick={() => {
                  D();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={M} className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                Tenant / Lease
              </label>
              <select
                value={d}
                onChange={(e) => u(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select tenant…</option>
                {c.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.tenant.firstName} {e.tenant.lastName}
                    {" — Unit "}
                    {e.unit.unitNumber}
                    {", "}
                    {e.unit.property.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Amount (AED)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={m}
                  onChange={(e) => x(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Status
                </label>
                <select
                  value={h}
                  onChange={(e) => CP(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="PAID">Paid</option>
                  <option value="PARTIAL">Partial</option>
                  <option value="PENDING">Pending</option>
                </select>
              </div>
            </div>
            {h === "PARTIAL" && (
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Amount Received (AED)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={b}
                  onChange={(e) => g(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {
                  ((i = parseFloat(m)),
                  (s = parseFloat(b)),
                  isNaN(i) || isNaN(s) || s <= 0 || s >= i ? null : (
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {formatCurrency(i - s)}
                      {" will remain outstanding."}
                    </p>
                  ))
                }
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Due Date
                </label>
                <input
                  type="date"
                  value={f}
                  onChange={(e) => v(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {(h === "PAID" || h === "PARTIAL") && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    Paid Date
                  </label>
                  <input
                    type="date"
                    value={y}
                    onChange={(e) => j(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>
            {(h === "PAID" || h === "PARTIAL") && (
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Payment Method
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {["BANK_TRANSFER", "CASH", "CARD", "CHEQUE"].map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => N(e)}
                      className={cn(
                        "py-2 rounded-lg border text-xs font-medium transition-all",
                        z === e
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-blue-400 hover:text-blue-600",
                      )}
                    >
                      {e === "BANK_TRANSFER"
                        ? "Bank"
                        : e === "CHEQUE"
                          ? "Cheque"
                          : e.charAt(0) + e.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                {"Notes "}
                <span className="font-normal normal-case text-zinc-400">(optional)</span>
              </label>
              <textarea
                value={w}
                onChange={(e) => A(e.target.value)}
                rows={2}
                placeholder="e.g. Cash received at office, receipt #123"
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
              />
            </div>
            {S && (
              <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
                {S}
              </p>
            )}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  D();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={C}
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {C ? "Saving…" : "Record Payment"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
const e2 = () => new Date().toISOString().slice(0, 10);
function CE4({ open, onClose, onSuccess }) {
  const [i, l] = useState([]);
  const [s, c] = useState("EXPENSE");
  const [o, d] = useState("");
  const [u, m] = useState("");
  const [x, CP] = useState("");
  const [b, g] = useState("");
  const [f, y] = useState("");
  const [j, z] = useState(e2());
  const [N, w] = useState("");
  const [A, C] = useState(false);
  const [E, S] = useState("");
  const [I, P] = useState(false);
  const [L, D] = useState(null);
  function M() {
    c("EXPENSE");
    d("");
    m("");
    CP("");
    g("");
    y("");
    z(e2());
    w("");
    S("");
    P(false);
    C(false);
    D(null);
  }
  async function O(e = false) {
    C(true);
    S("");
    try {
      const t = await fetch("/api/accounting/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: j,
          type: s,
          category: o,
          description: f,
          amount: parseFloat(b),
          propertyId: x || null,
          vendor: (s === "EXPENSE" && u) || null,
          billedToName: (s === "INCOME" && u) || null,
          notes: N || null,
          confirmDuplicate: e,
          generateInvoice: true,
        }),
      });
      if (t.status === 409) {
        P(true);
        C(false);
        return;
      }
      if (!t.ok) {
        const e = await t.json().catch(() => ({}));
        throw Error(typeof e?.error == "string" ? e.error : "Failed to save entry.");
      }
      const a = await t.json();
      D({ invoiceNumber: a.invoiceNumber ?? null, entryId: a.id });
      onSuccess?.();
    } catch (e) {
      S(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      C(false);
    }
  }
  useEffect(() => {
    if (open) {
      fetch("/api/properties")
        .then((e) => e.json())
        .then((e) => l(Array.isArray(e) ? e : []))
        .catch(() => {});
    }
  }, [open]);
  useEffect(() => {
    d("");
  }, [s]);
  if (!open) {
    return null;
  }
  const R = s === "EXPENSE" ? "Bill" : "Invoice";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => {
          M();
          onClose();
        }}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-indigo-600 dark:text-indigo-400" weight="duotone" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Quick Bill</p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                Record income or expense and generate a numbered document instantly
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              M();
              onClose();
            }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {L ? (
          <div className="flex flex-col items-center gap-3 px-6 py-10">
            <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center">
              <CheckCircle
                className="w-8 h-8 text-emerald-600 dark:text-emerald-400"
                weight="fill"
              />
            </div>
            <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {R}
              {" recorded"}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center">
              {formatCurrency(parseFloat(b))}
              {" — "}
              {f}
            </p>
            {L.invoiceNumber && (
              <a
                href={`/api/accounting/journal/${L.entryId}/pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <DownloadSimple className="w-4 h-4" />
                {L.invoiceNumber}
                {" — Download "}
                {R}
              </a>
            )}
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => {
                  M();
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                Add Another
              </button>
              <button
                onClick={() => {
                  M();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={function (e) {
              e.preventDefault();
              if (!o) {
                return void S("Select a category.");
              }
              if (!f.trim()) {
                return void S("Enter a description.");
              }
              const t = parseFloat(b);
              if (isNaN(t) || t <= 0) {
                S("Enter a valid amount.");
              } else {
                P(false);
                O(false);
              }
            }}
            className="px-6 py-5 space-y-4"
          >
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => c("INCOME")}
                className={cn(
                  "flex items-center justify-center gap-1.5 py-2.5 rounded-lg border text-sm font-semibold transition-all",
                  s === "INCOME"
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-emerald-400 hover:text-emerald-600",
                )}
              >
                <ArrowDownLeft className="w-4 h-4" />
                {" Income (Invoice)"}
              </button>
              <button
                type="button"
                onClick={() => c("EXPENSE")}
                className={cn(
                  "flex items-center justify-center gap-1.5 py-2.5 rounded-lg border text-sm font-semibold transition-all",
                  s === "EXPENSE"
                    ? "bg-red-600 border-red-600 text-white"
                    : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-red-400 hover:text-red-600",
                )}
              >
                <ArrowUpRight className="w-4 h-4" />
                {" Expense (Bill)"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Category
                </label>
                <select
                  value={o}
                  onChange={(e) => d(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select…</option>
                  {categoriesForType(s).map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Amount (AED)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={b}
                  onChange={(e) => g(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  {s === "EXPENSE" ? "Vendor" : "Billed To"}{" "}
                  <span className="font-normal normal-case text-zinc-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={u}
                  onChange={(e) => m(e.target.value)}
                  placeholder={s === "EXPENSE" ? "e.g. ACME Plumbing" : "e.g. Tenant or payer name"}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  {"Property "}
                  <span className="font-normal normal-case text-zinc-400">(optional)</span>
                </label>
                <select
                  value={x}
                  onChange={(e) => CP(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">None</option>
                  {i.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                Description
              </label>
              <input
                type="text"
                value={f}
                onChange={(e) => y(e.target.value)}
                placeholder="What is this for?"
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={j}
                onChange={(e) => z(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {I && (
              <div className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2.5 space-y-2">
                <p>A very similar entry already exists for this date and amount. Submit anyway?</p>
                <button
                  type="button"
                  onClick={() => O(true)}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 transition-colors"
                >
                  Submit Anyway
                </button>
              </div>
            )}
            {E && (
              <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
                {E}
              </p>
            )}
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              {"A numbered "}
              {R.toLowerCase()}
              {
                " document will be generated automatically and added to Accounting → Journal Entries."
              }
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  M();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={A}
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {A ? "Saving…" : `Create ${R}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
const e3 = {
  neutral: {
    bar: null,
    iconBg: "bg-zinc-100 dark:bg-zinc-800",
    iconRing: "ring-1 ring-zinc-200 dark:ring-zinc-700",
  },
  accent: {
    bar: "bg-blue-500",
    iconBg: "bg-blue-50 dark:bg-blue-950/40",
    iconRing: "ring-1 ring-blue-100 dark:ring-blue-900/30",
  },
  danger: {
    bar: "bg-red-500",
    iconBg: "bg-red-50 dark:bg-red-950/40",
    iconRing: "ring-1 ring-red-100 dark:ring-red-900/30",
  },
};
const e7 = {
  current: "bg-zinc-300 dark:bg-zinc-600",
  d1_30: "bg-blue-500",
  d31_60: "bg-amber-400",
  d61_90: "bg-orange-500",
  d90_plus: "bg-red-500",
};
function CE9({ title, value, subLabel, icon, accent, trend, valueSlot, belowValue, belowFoot }) {
  const d = e3[accent];
  return (
    <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
      {d.bar && <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${d.bar}`} />}
      <div className="pl-6 pr-4 pt-5 pb-4">
        <div
          className={`w-11 h-11 rounded-xl ${d.iconBg} ${d.iconRing} flex items-center justify-center mb-4`}
        >
          {icon}
        </div>
        <p className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-1.5">
          {title}
        </p>
        {valueSlot ?? (
          <p className="text-[1.65rem] font-bold text-zinc-900 dark:text-zinc-100 tracking-tight leading-none mb-3">
            {value}
          </p>
        )}
        {belowValue}
        <div className="flex items-center justify-between gap-2 min-h-[22px]">
          {subLabel && (
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate">{subLabel}</p>
          )}
          {trend && (
            <span
              className={cn(
                "flex items-center gap-0.5 text-[11px] font-semibold px-2 py-1 rounded-full shrink-0",
                trend.direction === "up"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                  : "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400",
              )}
            >
              {trend.direction === "up" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {trend.label}
            </span>
          )}
        </div>
        {belowFoot}
      </div>
    </div>
  );
}
function CTe({ percent }) {
  const a = Math.max(0, Math.min(100, percent));
  const r = 2 * Math.PI * 19;
  return (
    <svg width={50} height={50} viewBox="0 0 50 50" className="shrink-0" aria-hidden="true">
      <circle
        cx={25}
        cy={25}
        r={19}
        strokeWidth={6}
        fill="none"
        className="stroke-zinc-200 dark:stroke-zinc-700"
      />
      <circle
        cx={25}
        cy={25}
        r={19}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
        className="stroke-zinc-900 dark:stroke-zinc-100"
        strokeDasharray={`${(a / 100) * r} ${r}`}
        transform="rotate(-90 25 25)"
      />
      <text
        x={25}
        y={29}
        textAnchor="middle"
        className="fill-zinc-900 dark:fill-zinc-100 text-[12px] font-bold"
      >
        {Math.round(a)}%
      </text>
    </svg>
  );
}
function CTt({ data }) {
  if (data.length < 2) {
    return null;
  }
  const a = Math.min(...data);
  const r = Math.max(...data) - a || 1;
  const n = 96 / (data.length - 1);
  const i = data.map((e, t) => [2 + t * n, 2 + (1 - (e - a) / r) * 24]);
  const l = i
    .map((e, t) => `${t === 0 ? "M" : "L"}${e[0].toFixed(1)},${e[1].toFixed(1)}`)
    .join(" ");
  const [s, c] = i[i.length - 1];
  const o = `${l} L${s.toFixed(1)},28 L${i[0][0].toFixed(1)},28 Z`;
  return (
    <svg
      width="100%"
      height={28}
      viewBox="0 0 100 28"
      preserveAspectRatio="none"
      className="mt-1.5 mb-2 block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dashSparkGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563eb" stopOpacity={0.32} />
          <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={o} fill="url(#dashSparkGradient)" />
      <path
        d={l}
        fill="none"
        stroke="#2563eb"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={s} cy={c} r={2.4} fill="#2563eb" />
    </svg>
  );
}
function CTa({ buckets }) {
  const a = buckets.reduce((e, t) => e + t.amount, 0);
  const r = buckets.filter((e) => e.amount > 0);
  return a <= 0 || r.length === 0 ? null : (
    <div className="mt-2.5 flex h-[6px] gap-[1.5px] overflow-hidden rounded-full">
      {r.map((e) => (
        <div
          key={e.key}
          className={e7[e.key] ?? "bg-zinc-400"}
          style={{ width: `${(e.amount / a) * 100}%` }}
        />
      ))}
    </div>
  );
}
function tr(e) {
  const { cx, cy } = e;
  return cx == null || cy == null ? null : (
    <circle
      cx={cx}
      cy={cy}
      r={3}
      className="fill-white dark:fill-zinc-900 stroke-zinc-400 dark:stroke-zinc-600"
      strokeWidth={1.4}
    />
  );
}
function CTn(e) {
  const { active, payload, label } = e;
  return active && payload && payload.length !== 0 ? (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 shadow-md text-sm">
      <p className="font-semibold text-zinc-700 dark:text-zinc-300 mb-1">{label}</p>
      {payload.map((e, a) => (
        <p key={a} style={{ color: e.color }}>
          {e.name}
          {": "}
          {formatCurrency(Number(e.value))}
        </p>
      ))}
    </div>
  ) : null;
}
function ti(e) {
  if (!(e.kind === "payment")) {
    e.kind;
  }
  return e.data.status;
}
function CTl({ items }) {
  return items.length === 0 ? (
    <p className="text-sm text-muted-foreground text-center py-8">No recent activity</p>
  ) : (
    <div className="relative pl-2">
      <div className="absolute left-[17px] top-5 bottom-5 w-px bg-zinc-100 dark:bg-zinc-800" />
      <div className="space-y-4">
        {items.map((e, a) => {
          var r;
          var n;
          return (
            <div key={`${e.kind}-${a}`} className="flex gap-4 relative group">
              <div className="shrink-0 mt-1">
                <div
                  className={`w-4 h-4 rounded-full ${((r = e.kind), (n = ti(e)), r === "payment" ? (n === "PAID" ? "bg-emerald-500" : n === "OVERDUE" ? "bg-red-500" : "bg-amber-400") : r === "lease" ? "bg-blue-500" : "bg-zinc-400 dark:bg-zinc-500")} ring-4 ring-white dark:ring-zinc-900 shadow-sm z-10 relative group-hover:scale-110 transition-transform`}
                />
              </div>
              <div className="flex-1 min-w-0 flex items-start justify-between gap-3 bg-white dark:bg-zinc-900 p-3 rounded-lg border border-transparent group-hover:border-zinc-100 dark:group-hover:border-zinc-800 group-hover:shadow-sm transition-all -mt-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {(function (e) {
                      if (e.kind === "payment") {
                        const t =
                          e.data.status === "PAID"
                            ? "Payment received"
                            : e.data.status === "OVERDUE"
                              ? "Overdue payment"
                              : "Pending payment";
                        return `${t} — ${formatCurrency(Number(e.data.amount))}`;
                      }
                      return e.kind === "lease"
                        ? `New lease — ${e.data.tenant.firstName} ${e.data.tenant.lastName}, Unit ${e.data.unit.unitNumber}`
                        : `Maintenance: ${e.data.title} (${e.data.priority.charAt(0) + e.data.priority.slice(1).toLowerCase()})`;
                    })(e)}
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">
                    {e.kind === "payment"
                      ? `${e.data.lease.unit.property.name} \xb7 Unit ${e.data.lease.unit.unitNumber} \xb7 ${formatDate(e.data.dueDate)}`
                      : e.kind === "lease"
                        ? `${e.data.unit.property.name} \xb7 Unit ${e.data.unit.unitNumber} \xb7 from ${formatDate(e.data.startDate)}`
                        : `${e.data.unit.property.name} \xb7 Unit ${e.data.unit.unitNumber} \xb7 ${formatDate(e.data.createdAt)}`}
                  </p>
                </div>
                <div className="shrink-0">
                  <StatusBadge status={ti(e)} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export function DashboardContent({
  initialData,
  initialPayments,
  initialLeases,
  initialMaintenance,
}) {
  const [CP, b] = useState(initialData);
  const [P, L] = useState([]);
  const [D, M] = useState(new Date());
  const [, O] = useState(0);
  const [R, T] = useState(false);
  const [F, V] = useState(false);
  const [H, $] = useState(false);
  const [Z, B] = useState(0);
  const W = useRef(null);
  useEffect(() => {
    const e = setInterval(() => O((e) => e + 1), 1e3);
    return () => clearInterval(e);
  }, []);
  const U = useCallback(
    (e, t, a) =>
      [
        ...(Array.isArray(e) ? e.slice(0, 5) : []).map((e) => ({
          kind: "payment",
          date: e.dueDate,
          data: e,
        })),
        ...(Array.isArray(t) ? t.slice(0, 3) : []).map((e) => ({
          kind: "lease",
          date: e.startDate,
          data: e,
        })),
        ...(Array.isArray(a) ? a.slice(0, 3) : []).map((e) => ({
          kind: "maintenance",
          date: e.createdAt,
          data: e,
        })),
      ]
        .sort((e, t) => new Date(t.date).getTime() - new Date(e.date).getTime())
        .slice(0, 8),
    [],
  );
  const G = useCallback(async () => {
    try {
      T(true);
      const e = await fetch("/api/dashboard");
      if (!e.ok) {
        return;
      }
      const t = await e.json();
      if (t.stats) {
        b(t.stats);
      }
      L(U(t.recentPayments ?? [], t.recentLeases ?? [], t.recentMaintenance ?? []));
      M(new Date());
    } catch {
    } finally {
      setTimeout(() => T(false), 400);
    }
  }, [U]);
  useEffect(
    () => (
      fetch("/api/notifications/generate", { method: "POST" }).catch((e) => {
        console.error("[dashboard] Failed to generate notifications:", e);
      }),
      fetch("/api/leases?status=ACTIVE")
        .then((e) => (e.ok ? e.json() : null))
        .then((e) => {
          if (!e) {
            return;
          }
          const t = Array.isArray(e.data) ? e.data : [];
          const a = new Date();
          const r = new Date(a.getTime() + 2592e6);
          B(
            t.filter((e) => {
              if (!e.endDate) {
                return false;
              }
              const t = new Date(e.endDate);
              return t >= a && t <= r;
            }).length,
          );
        })
        .catch(() => {}),
      L(U(initialPayments, initialLeases, initialMaintenance)),
      G(),
      (W.current = setInterval(G, 3e4)),
      () => {
        if (W.current) {
          clearInterval(W.current);
        }
      }
    ),
    [initialPayments, initialLeases, initialMaintenance, U, G],
  );
  if (!CP) {
    return <div className="p-6 text-red-500">Failed to load dashboard data.</div>;
  }
  const K =
    CP.overduePaymentsCount ?? CP.recentPayments.filter((e) => e.status === "OVERDUE").length;
  const _X = Math.floor((new Date().getTime() - D.getTime()) / 1e3);
  const _ = _X < 10 ? "Just now" : `${_X}s ago`;
  return (
    <div className="flex-1 p-6 space-y-6">
      <div className="flex justify-end -mt-2">
        <button
          onClick={G}
          disabled={R}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        >
          <ArrowsClockwise className={`w-3.5 h-3.5 ${R ? "animate-spin" : ""}`} />
          <span>
            {"Updated "}
            {_}
          </span>
        </button>
      </div>
      <AnimateIn stagger={true} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <CE9
          title="Total Properties"
          value={CP.totalProperties}
          subLabel={`${CP.totalUnits} total units`}
          icon={<Buildings className="w-6 h-6 text-zinc-600 dark:text-zinc-400" weight="duotone" />}
          accent="neutral"
        />
        <CE9
          title="Occupancy Rate"
          value={`${CP.occupancyRate}%`}
          subLabel={`${CP.occupiedUnits} occupied / ${CP.vacantUnits} vacant`}
          icon={<House className="w-6 h-6 text-zinc-600 dark:text-zinc-400" weight="duotone" />}
          accent="neutral"
          valueSlot={
            <div className="flex items-center gap-3 mb-3">
              <CTe percent={CP.occupancyRate} />
              <p className="text-[1.4rem] font-bold text-zinc-900 dark:text-zinc-100 tracking-tight leading-none">
                {CP.occupancyRate}%
              </p>
            </div>
          }
          trend={
            CP.occupancyRate >= 70
              ? { direction: "up", label: "Healthy" }
              : { direction: "down", label: "Low" }
          }
        />
        <CE9
          title="Collected This Month"
          value={formatCurrencyCompact(CP.collectedThisMonth)}
          subLabel={`Expected: ${formatCurrencyCompact(CP.expectedMonthlyRevenue)}`}
          icon={
            <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" weight="duotone" />
          }
          accent="accent"
          belowValue={<CTt data={CP.monthlyRevenue.map((e) => e.collected)} />}
          trend={
            CP.collectedThisMonth >= CP.expectedMonthlyRevenue
              ? { direction: "up", label: "On target" }
              : undefined
          }
        />
        <CE9
          title="Overdue Payments"
          value={formatCurrencyCompact(CP.overdueAmount)}
          subLabel={`${K} overdue payment${K !== 1 ? "s" : ""}`}
          icon={<Warning className="w-6 h-6 text-red-600 dark:text-red-400" weight="duotone" />}
          accent="danger"
          belowFoot={<CTa buckets={CP.arrearsSummary.buckets} />}
          trend={CP.overdueAmount > 0 ? { direction: "down", label: "Needs attention" } : undefined}
        />
        <CE9
          title="Vacant Units"
          value={CP.vacantUnits}
          subLabel={
            CP.avgDaysVacant !== null && CP.avgDaysVacant > 0
              ? `Avg ${CP.avgDaysVacant} days vacant`
              : "No vacancy duration data"
          }
          icon={<DoorOpen className="w-6 h-6 text-zinc-600 dark:text-zinc-400" weight="duotone" />}
          accent="neutral"
          trend={
            CP.vacantUnits > 0
              ? { direction: "down", label: "Needs tenants" }
              : { direction: "up", label: "Fully occupied" }
          }
        />
      </AnimateIn>
      <AnimateIn stagger={true} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "New Tenant",
            href: "/tenants/new",
            icon: <UserPlus className="w-5 h-5 text-zinc-500 dark:text-zinc-400" weight="duotone" />,
          },
          {
            label: "New Lease",
            href: "/leases/new",
            icon: (
              <FileText className="w-5 h-5 text-zinc-500 dark:text-zinc-400" weight="duotone" />
            ),
          },
        ].map((e) => (
          <Link
            key={e.href}
            href={e.href}
            className="group flex flex-col items-center justify-center gap-1 h-14 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm transition-all"
          >
            {e.icon}
            <span className="text-xs font-medium text-zinc-600 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100 transition-colors">
              {e.label}
            </span>
          </Link>
        ))}
        <button
          onClick={() => V(true)}
          className="group flex flex-col items-center justify-center gap-1 h-14 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm transition-all"
        >
          <CreditCard className="w-5 h-5 text-zinc-500 dark:text-zinc-400" weight="duotone" />
          <span className="text-xs font-medium text-zinc-600 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100 transition-colors">
            Record Payment
          </span>
        </button>
        <button
          onClick={() => $(true)}
          className="group flex flex-col items-center justify-center gap-1 h-14 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm transition-all"
        >
          <Receipt className="w-5 h-5 text-zinc-500 dark:text-zinc-400" weight="duotone" />
          <span className="text-xs font-medium text-zinc-600 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100 transition-colors">
            Quick Bill
          </span>
        </button>
      </AnimateIn>
      <CEq open={F} onClose={() => V(false)} onSuccess={G} />
      <CE4 open={H} onClose={() => $(false)} onSuccess={G} />
      {(Z > 0 || K > 0) && (
        <div className="flex flex-wrap gap-2">
          {Z > 0 && (
            <Link
              href="/leases?status=EXPIRING_SOON"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-amber-50 border-amber-200 text-amber-800 text-sm font-medium hover:bg-amber-100 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950/80 transition-colors"
            >
              <Warning className="w-4 h-4 shrink-0" />
              {Z}
              {" lease"}
              {Z !== 1 ? "s" : ""}
              {" expiring within 30 days"}
            </Link>
          )}
          {K > 0 && (
            <Link
              href="/payments?status=OVERDUE"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-red-50 border-red-200 text-red-700 text-sm font-medium hover:bg-red-100 dark:bg-red-950 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/80 transition-colors"
            >
              <Warning className="w-4 h-4 shrink-0" />
              {K}
              {" overdue payment"}
              {K !== 1 ? "s" : ""}
            </Link>
          )}
        </div>
      )}
      <AnimateIn stagger={true} className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendUp className="w-4 h-4 text-zinc-400" />
              Revenue — Last 6 Months
            </CardTitle>
          </CardHeader>
          <CardContent>
            {CP.monthlyRevenue.length === 0 ? (
              <div className="h-[280px] flex flex-col items-center justify-center text-muted-foreground gap-2">
                <TrendUp className="w-8 h-8 opacity-50" />
                <p className="text-sm font-medium">No revenue data yet</p>
                <p className="text-xs opacity-70">Revenue will appear once payments are recorded</p>
              </div>
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={CP.monthlyRevenue}
                    margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="revenueBarGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity={0.55} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: "#71717a" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: "#71717a" }}
                      tickFormatter={(e) => (e >= 1e3 ? `${(e / 1e3).toFixed(0)}k` : String(e))}
                      axisLine={false}
                      tickLine={false}
                      width={48}
                    />
                    <Tooltip content={(e) => <CTn {...e} />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="collected"
                      name="Collected"
                      fill="url(#revenueBarGradient)"
                      radius={[5, 5, 0, 0]}
                      isAnimationActive={false}
                    />
                    <Line
                      dataKey="expected"
                      name="Target"
                      stroke="#a1a1aa"
                      strokeWidth={1.6}
                      strokeDasharray="4 3"
                      dot={tr}
                      activeDot={false}
                      isAnimationActive={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <House className="w-4 h-4 text-zinc-400" />
              Occupancy Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CEX data={CP.occupancyTrend} />
          </CardContent>
        </Card>
      </AnimateIn>
      <AnimateIn>
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Warning className="w-4 h-4 text-red-500" />
                Collections
              </span>
              <Link
                href="/collections"
                className="flex items-center gap-1 text-xs font-normal text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
              >
                {"View all "}
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {CP.arrearsSummary.totalCount === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-500">No outstanding balances.</p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                  <div className="mb-3 flex items-baseline justify-between">
                    <span className="text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">
                      {formatCurrency(CP.arrearsSummary.totalOutstanding)}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {CP.arrearsSummary.totalCount}
                      {" unpaid payment"}
                      {CP.arrearsSummary.totalCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {CP.arrearsSummary.buckets.map((e) => {
                      const a = Math.max(1, ...CP.arrearsSummary.buckets.map((e) => e.amount));
                      return (
                        <div key={e.key} className="flex items-center gap-3 text-xs">
                          <span className="w-16 shrink-0 text-zinc-500 dark:text-zinc-400">
                            {e.label}
                          </span>
                          <div className="h-4 flex-1 overflow-hidden rounded bg-zinc-100 dark:bg-zinc-800">
                            <div
                              className={`h-full rounded ${e7[e.key] ?? "bg-zinc-400"}`}
                              style={{
                                width: `${e.amount > 0 ? Math.max(4, (e.amount / a) * 100) : 0}%`,
                              }}
                            />
                          </div>
                          <span className="w-20 shrink-0 text-right font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                            {formatCurrencyCompact(e.amount)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400">
                    Most overdue
                  </p>
                  <div className="space-y-1">
                    {CP.arrearsSummary.topTenants.map((e) => (
                      <div
                        key={e.tenantId}
                        className="flex items-center justify-between py-1 text-sm"
                      >
                        <span className="truncate text-zinc-700 dark:text-zinc-300">
                          {e.tenantName}
                        </span>
                        <span className="ml-2 shrink-0 font-medium tabular-nums text-red-600 dark:text-red-400">
                          {formatCurrencyCompact(e.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </AnimateIn>
      <AnimateIn>
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-zinc-700 dark:text-zinc-300">
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CTl items={P} />
          </CardContent>
        </Card>
      </AnimateIn>
    </div>
  );
}
