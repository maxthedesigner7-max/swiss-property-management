"use client";
// Reconstructed from the production build (module 42334).
import {
  ArrowsDownUp,
  CheckCircle,
  CheckSquare,
  CircleNotch,
  Clock,
  CreditCard,
  DownloadSimple,
  MagnifyingGlass,
  Square,
  UploadSimple,
  Warning,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
import { StatusBadge } from "@/components/ui/status-badge";
import { fetchAllPayments } from "@/lib/fetch-all-payments";
import { balanceOf, isOverdue, receivedOf, sumMoney } from "@/lib/payments";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
const j = ["current", "d1_30", "d31_60", "d61_90", "d90_plus"];
const y = {
  current: "Current",
  d1_30: "1–30 days",
  d31_60: "31–60 days",
  d61_90: "61–90 days",
  d90_plus: "90+ days",
};
function E(e) {
  const t = new Date(e);
  const a = t.getFullYear();
  const r = String(t.getMonth() + 1).padStart(2, "0");
  return `${a}-${r}`;
}
function V(e) {
  const t = (e[0] ?? "a").toLowerCase();
  return t >= "a" && t <= "f"
    ? "bg-blue-100 text-blue-700"
    : t >= "g" && t <= "m"
      ? "bg-green-100 text-green-700"
      : t >= "n" && t <= "s"
        ? "bg-orange-100 text-orange-700"
        : "bg-purple-100 text-purple-700";
}
function A(e) {
  return e === "PAID"
    ? "bg-emerald-500"
    : e === "OVERDUE"
      ? "bg-red-500"
      : e === "PENDING"
        ? "bg-amber-400"
        : "bg-zinc-400";
}
function z(e) {
  return Math.floor((Date.now() - new Date(e).getTime()) / 864e5);
}
const D = {
  current: "bg-zinc-300 dark:bg-zinc-600",
  d1_30: "bg-blue-500",
  d31_60: "bg-amber-400",
  d61_90: "bg-orange-500",
  d90_plus: "bg-red-500",
};
function C(e) {
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}`;
}
export function PaymentsList() {
  const [e, M] = useState([]);
  const [S, H] = useState([]);
  const [Z, L] = useState("ALL");
  const [P, I] = useState("ALL");
  const [F, R] = useState("ALL");
  const [O, T] = useState([]);
  const [$, U] = useState(true);
  const [B, _] = useState(new Set());
  const [q, G] = useState(false);
  const [K, W] = useState(null);
  const [_X, J] = useState("");
  const [Y, Q] = useState(false);
  const [ee, et] = useState(null);
  const [ea, er] = useState("dueDate");
  const [el, en] = useState("desc");
  const [paidOn, setPaidOn] = useState(() => new Date().toISOString().split("T")[0]);
  const [bulkConfirm, setBulkConfirm] = useState(null);
  const [bulkError, setBulkError] = useState(null);
  const [es, ei] = useState("");
  const ed = (function () {
    const e = [];
    const t = new Date();
    for (let a = 0; a < 12; a++) {
      const r = new Date(t.getFullYear(), t.getMonth() - a, 1);
      e.push({
        label: r.toLocaleDateString("en-AE", { month: "long", year: "numeric" }),
        value: C(r),
      });
    }
    return e;
  })();
  const ec = useCallback(async () => {
    U(true);
    try {
      M(await fetchAllPayments(Z !== "ALL" ? `status=${Z}` : ""));
    } catch {
      M([]);
    } finally {
      U(false);
    }
  }, [Z]);
  useEffect(() => {
    !(async function () {
      try {
        H(await fetchAllPayments());
      } catch {}
      try {
        const e = await fetch("/api/properties");
        const t = await e.json();
        T(t);
      } catch {}
    })();
  }, []);
  useEffect(() => {
    !(async function () {
      await ec();
    })();
  }, [ec]);
  const eo = C(new Date());
  const em = S.filter((e) => E(e.dueDate) === eo);
  const eu = em.reduce((e, t) => e + Number(t.amount), 0);
  // Money figures count what was actually received, so part payments show up.
  const ex = sumMoney(em.map(receivedOf));
  const overdueThisMonth = em.filter((e) => isOverdue(e));
  const eh = sumMoney(overdueThisMonth.map(balanceOf));
  const ep = overdueThisMonth.length;
  const eg = sumMoney(em.filter((e) => !isOverdue(e)).map(balanceOf));
  const eb = eu > 0 ? Math.round((ex / eu) * 100) : 0;
  const ef = es.trim().toLowerCase();
  const ev = e.filter((e) => {
    if ((P !== "ALL" && e.lease.unit.property.id !== P) || (F !== "ALL" && E(e.dueDate) !== F)) {
      return false;
    }
    if (ef) {
      const t = `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`.toLowerCase();
      const a = e.lease.unit.property.name.toLowerCase();
      const r = e.lease.unit.unitNumber.toLowerCase();
      if (!t.includes(ef) && !a.includes(ef) && !r.includes(ef)) {
        return false;
      }
    }
    return true;
  });
  const eN = [...ev].sort((e, t) => {
    const a = el === "asc" ? 1 : -1;
    if (ea === "amount") {
      return a * (Number(e.amount) - Number(t.amount));
    }
    if (ea === "dueDate") {
      return a * (new Date(e.dueDate).getTime() - new Date(t.dueDate).getTime());
    }
    if (ea === "tenant") {
      const r = `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`;
      const l = `${t.lease.tenant.firstName} ${t.lease.tenant.lastName}`;
      return a * r.localeCompare(l);
    }
    return 0;
  });
  const ej = eN.filter((e) => isOverdue(e));
  const ey = eN.filter((e) => !isOverdue(e));
  const ek = sumMoney(ej.map(balanceOf));
  const ew = j
    .map((e) => ({
      key: e,
      amount: ej
        .filter((t) => {
          var a;
          return (
            ((a = z(t.dueDate)) <= 0
              ? "current"
              : a <= 30
                ? "d1_30"
                : a <= 60
                  ? "d31_60"
                  : a <= 90
                    ? "d61_90"
                    : "d90_plus") === e
          );
        })
        .reduce((e, t) => e + balanceOf(t), 0),
    }))
    .filter((e) => e.amount > 0);
  const eE = new Map();
  for (let e of ey) {
    const t = E(e.dueDate);
    if (!eE.has(t)) {
      eE.set(t, {
        label: new Date(e.dueDate).toLocaleDateString("en-AE", { month: "long", year: "numeric" }),
        sortKey: t,
        items: [],
      });
    }
    eE.get(t).items.push(e);
  }
  const eV = Array.from(eE.values()).sort((e, t) => t.sortKey.localeCompare(e.sortKey));
  function eA(e) {
    _((t) => {
      const a = new Set(t);
      if (a.has(e)) {
        a.delete(e);
      } else {
        a.add(e);
      }
      return a;
    });
  }
  async function ez() {
    ec();
    try {
      H(await fetchAllPayments());
    } catch {}
  }
  function eD(e) {
    if (B.size === 0) {
      return;
    }
    // S holds every payment (the visible list may be filtered by status).
    const withMoney = S.filter((t) => B.has(t.id) && receivedOf(t) > 0);
    const received = sumMoney(withMoney.map(receivedOf));
    if (withMoney.length > 0) {
      setBulkConfirm({
        status: e,
        message: `${withMoney.length} of the selected payments ${withMoney.length === 1 ? "has" : "have"} money recorded as received (${formatCurrency(received)} in total). Marking ${withMoney.length === 1 ? "it" : "them"} ${e === "OVERDUE" ? "overdue" : "pending"} removes that money and the paid date.`,
      });
      return;
    }
    applyBulkStatus(e);
  }
  async function applyBulkStatus(e) {
    G(true);
    setBulkError(null);
    try {
      const t = await fetch("/api/payments/bulk-update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(B), status: e }),
      });
      if (!t.ok) {
        const a = await t.json().catch(() => null);
        setBulkError(typeof a?.error == "string" ? a.error : "Couldn't update the selected payments. Please try again.");
        return;
      }
      _(new Set());
      await ez();
    } catch {
      setBulkError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      G(false);
    }
  }
  function eC(e) {
    J("");
    et(null);
    setPaidOn(new Date().toISOString().split("T")[0]);
    W({ mode: "single", id: e });
  }
  async function eM() {
    if (K && _X) {
      Q(true);
      et(null);
      try {
        let e;
        const t = paidOn;
        if (
          !(e =
            K.mode === "single" && K.id
              ? await fetch(`/api/payments/${K.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ status: "PAID", method: _X, paidDate: t }),
                })
              : await fetch("/api/payments/bulk-update", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ids: Array.from(B),
                    status: "PAID",
                    method: _X,
                    paidDate: t,
                  }),
                })).ok
        ) {
          const t = await e.json().catch(() => null);
          const a =
            typeof t?.error == "string" ? t.error : "Couldn't mark this as paid. Please try again.";
          et(a);
          return;
        }
        if (K.mode === "bulk") {
          _(new Set());
        }
        W(null);
        await ez();
      } catch {
        et("Couldn't reach the server. Check your connection and try again.");
      } finally {
        Q(false);
      }
    }
  }
  return (
    <div className="flex-1 p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4">
          <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-2.5">
            <CreditCard className="w-4 h-4 text-zinc-500 dark:text-zinc-400" weight="duotone" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100">{formatCurrency(eu)}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Total This Month</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center">
              <CheckCircle
                className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                weight="duotone"
              />
            </div>
            {eu > 0 && (
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 rounded-full px-2 py-0.5">
                {eb}%
              </span>
            )}
          </div>
          <p className="text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(ex)}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Collected</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4">
          <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 flex items-center justify-center mb-2.5">
            <Warning className="w-4 h-4 text-red-600 dark:text-red-400" weight="duotone" />
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-lg sm:text-xl font-bold text-red-600 dark:text-red-400">{formatCurrency(eh)}</p>
            {ep > 0 && (
              <Badge variant="destructive" className="text-xs">
                {ep}
              </Badge>
            )}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Overdue (This Month)</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4">
          <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center mb-2.5">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" weight="duotone" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-400">
            {formatCurrency(eg)}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Pending</p>
        </div>
      </div>
      {B.size > 0 && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl flex-wrap">
          <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
            {B.size}
            {" selected"}
          </span>
          <div className="flex items-center gap-2 flex-1 flex-wrap">
            <Button
              size="sm"
              className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white h-8 text-xs"
              disabled={q}
              onClick={function () {
                if (B.size !== 0) {
                  J("");
                  et(null);
                  setPaidOn(new Date().toISOString().split("T")[0]);
                  W({ mode: "bulk" });
                }
              }}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Mark Paid
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 h-8 text-xs"
              disabled={q}
              onClick={() => eD("OVERDUE")}
            >
              <Warning className="w-3.5 h-3.5" />
              Mark Overdue
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 h-8 text-xs"
              disabled={q}
              onClick={() => eD("PENDING")}
            >
              Mark Pending
            </Button>
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-zinc-500"
            onClick={() => _(new Set())}
          >
            <X className="w-4 h-4" />
          </Button>
          {bulkError && <p className="w-full text-xs text-red-600 dark:text-red-400">{bulkError}</p>}
        </div>
      )}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 flex-1 min-w-[220px] max-w-sm">
          <MagnifyingGlass className="w-4 h-4 text-zinc-400 flex-shrink-0" weight="duotone" />
          <input
            type="text"
            placeholder="Search tenant, unit, or property…"
            value={es}
            onChange={(e) => ei(e.target.value)}
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-zinc-400 text-zinc-900 dark:text-zinc-100"
          />
        </div>
        <span className="text-xs text-zinc-400 mr-1">Sort by:</span>
        {["dueDate", "amount", "tenant"].map((e) => (
          <button
            key={e}
            onClick={() => {
              if (ea === e) {
                en((e) => (e === "asc" ? "desc" : "asc"));
              } else {
                er(e);
                en("asc");
              }
            }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors border ${ea === e ? "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300" : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
          >
            {e === "dueDate" ? "Due Date" : e.charAt(0).toUpperCase() + e.slice(1)}
            {ea === e && <ArrowsDownUp className="w-3 h-3" />}
          </button>
        ))}
        <button
          onClick={function () {
            const e = [
              ["Tenant", "Property", "Unit", "Amount", "Received", "Due Date", "Paid Date", "Status", "Method"],
            ];
            for (let t of ev) {
              e.push([
                `${t.lease.tenant.firstName} ${t.lease.tenant.lastName}`,
                t.lease.unit.property.name,
                t.lease.unit.unitNumber,
                String(Number(t.amount)),
                String(receivedOf(t)),
                formatDate(t.dueDate),
                t.paidDate ? formatDate(t.paidDate) : "",
                t.status,
                t.method ?? "",
              ]);
            }
            const t = e.map((e) => e.map((e) => `"${e.replace(/"/g, '""')}"`).join(",")).join("\n");
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" }));
            a.download = "payments.csv";
            a.click();
            URL.revokeObjectURL(a.href);
          }}
          className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <DownloadSimple className="w-3 h-3" />
          {" Export CSV"}
        </button>
      </div>
      <div className="flex items-center gap-3 mb-6 flex-wrap justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={function () {
              const e = ev.map((e) => e.id);
              if (e.every((e) => B.has(e))) {
                _(new Set());
              } else {
                _(new Set(e));
              }
            }}
            className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 transition-colors pr-3 mr-1 border-r border-zinc-200 dark:border-zinc-700"
          >
            {ev.length > 0 && ev.every((e) => B.has(e.id)) ? (
              <CheckSquare className="w-4 h-4 text-blue-600" />
            ) : (
              <Square className="w-4 h-4" />
            )}
            Select all
          </button>
          <Select value={Z} onValueChange={L}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Payments</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="PAID">Paid</SelectItem>
              <SelectItem value="OVERDUE">Overdue</SelectItem>
              <SelectItem value="PARTIAL">Partial</SelectItem>
            </SelectContent>
          </Select>
          <Select value={P} onValueChange={I}>
            <SelectTrigger className="w-52">
              <SelectValue placeholder="All Properties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Properties</SelectItem>
              {O.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={F} onValueChange={R}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All Months" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Months</SelectItem>
              {ed.map((e) => (
                <SelectItem key={e.value} value={e.value}>
                  {e.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" className="gap-2" asChild={true}>
          <Link href="/payments/import">
            <UploadSimple className="w-4 h-4" />
            Import CSV
          </Link>
        </Button>
      </div>
      {$ ? (
        <div className="space-y-3 animate-pulse">
          {[undefined, undefined, undefined, undefined, undefined].map((e, a) => (
            <div key={a} className="h-16 bg-zinc-200 dark:bg-zinc-700 rounded-lg" />
          ))}
        </div>
      ) : eN.length === 0 ? (
        <div className="text-center py-16">
          <CreditCard className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-4" />
          <p className="text-zinc-500 dark:text-zinc-400">No payments found</p>
        </div>
      ) : (
        <div className="space-y-6">
          {ej.length > 0 && (
            <div className="bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-800 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Warning className="text-red-500 flex-shrink-0" size={16} weight="duotone" />
                <span className="font-semibold text-red-800 dark:text-red-300">
                  Overdue payments
                </span>
                <Badge variant="destructive" className="text-xs">
                  {ej.length}
                </Badge>
              </div>
              {ew.length > 0 && (
                <div className="mb-3">
                  <div className="flex h-1.5 gap-[2px] rounded-full overflow-hidden mb-1.5">
                    {ew.map((e) => (
                      <div
                        key={e.key}
                        className={D[e.key]}
                        style={{ width: `${(e.amount / ek) * 100}%` }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    {ew.map((e) => (
                      <span
                        key={e.key}
                        className="text-[10px] text-red-700/70 dark:text-red-400/70 flex items-center gap-1"
                      >
                        <span className={`w-1.5 h-1.5 rounded-sm ${D[e.key]}`} />
                        {y[e.key]}
                        {": "}
                        {formatCurrency(e.amount)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="bg-white dark:bg-zinc-900 border border-red-100 dark:border-red-900 rounded-lg overflow-hidden divide-y divide-red-50 dark:divide-red-900/50">
                {ej.map((e) => {
                  const a = `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`;
                  const r = V(e.lease.tenant.firstName);
                  const l = z(e.dueDate);
                  return (
                    <div
                      key={e.id}
                      className={`flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors ${B.has(e.id) ? "bg-blue-50 dark:bg-blue-950/30" : ""}`}
                    >
                      <button
                        type="button"
                        onClick={(t) => {
                          t.stopPropagation();
                          eA(e.id);
                        }}
                        className="flex items-center justify-center text-zinc-400 hover:text-blue-600 transition-colors flex-shrink-0"
                      >
                        {B.has(e.id) ? (
                          <CheckSquare className="w-4 h-4 text-blue-600" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${A(e.status)}`} />
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${r}`}
                      >
                        {getInitials(a)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-tight">
                          {a}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {e.lease.unit.property.name}
                          {" · Unit "}
                          {e.lease.unit.unitNumber}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5 flex-wrap">
                          <span>
                            {"Due "}
                            {formatDate(e.dueDate)}
                          </span>
                          {l > 0 && (
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${l > 60 ? "bg-red-600 text-white dark:bg-red-500" : l > 30 ? "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400" : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"}`}
                            >
                              {l}
                              {" days overdue"}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                          {formatCurrency(Number(e.amount))}
                        </p>
                        {e.status === "PARTIAL" && (
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(receivedOf(e))}
                            {" received"}
                          </p>
                        )}
                        <StatusBadge status={e.status} />
                      </div>
                      <div className="flex-shrink-0 min-w-[120px] flex justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-7 gap-1 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                          onClick={(t) => {
                            t.preventDefault();
                            eC(e.id);
                          }}
                        >
                          <CheckCircle className="w-3 h-3" />
                          Mark Paid
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {eV.map((e) => {
            const a = e.items.reduce((e, t) => e + Number(t.amount), 0);
            return (
              <div key={e.sortKey}>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    {e.label}
                  </h3>
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">
                    {"· "}
                    {e.items.length}
                    {" payment"}
                    {e.items.length !== 1 ? "s" : ""}
                    {" · "}
                    {formatCurrency(a)}
                    {" total"}
                  </span>
                </div>
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-800">
                  {e.items.map((e) => {
                    const CA = `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`;
                    const l = V(e.lease.tenant.firstName);
                    let s = null;
                    if (e.status === "PAID") {
                      s = (
                        <p className="text-xs text-muted-foreground">
                          {e.receiptNumber ? `${e.receiptNumber} \xb7 ` : ""}
                          {"Due "}
                          {formatDate(e.dueDate)}
                          {e.paidDate ? ` \xb7 Paid ${formatDate(e.paidDate)}` : ""}
                        </p>
                      );
                    } else {
                      if (e.status === "PENDING") {
                        s = (
                          <p className="text-xs text-muted-foreground">
                            {"Due "}
                            {formatDate(e.dueDate)}
                          </p>
                        );
                      }
                    }
                    return (
                      <div
                        key={e.id}
                        className={`flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors ${B.has(e.id) ? "bg-blue-50 dark:bg-blue-950/30" : ""}`}
                      >
                        <button
                          type="button"
                          onClick={(t) => {
                            t.stopPropagation();
                            eA(e.id);
                          }}
                          className="flex items-center justify-center text-zinc-400 hover:text-blue-600 transition-colors flex-shrink-0"
                        >
                          {B.has(e.id) ? (
                            <CheckSquare className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${A(e.status)}`} />
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${l}`}
                        >
                          {getInitials(CA)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-tight">
                            {CA}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {e.lease.unit.property.name}
                            {" · Unit "}
                            {e.lease.unit.unitNumber}
                          </p>
                          {s}
                        </div>
                        <div className="hidden sm:block text-center flex-shrink-0 min-w-[110px]">
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {"Due "}
                            {formatDate(e.dueDate)}
                          </p>
                          {e.paidDate && (
                            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                              {"Paid "}
                              {formatDate(e.paidDate)}
                            </p>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                            {formatCurrency(Number(e.amount))}
                          </p>
                          {e.status === "PARTIAL" && (
                            <p className="text-xs text-muted-foreground">
                              {formatCurrency(receivedOf(e))}
                              {" received"}
                            </p>
                          )}
                          <StatusBadge status={e.status} />
                        </div>
                        <div className="flex-shrink-0 min-w-[120px] flex items-center justify-end gap-1">
                          {e.status === "PENDING" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs h-7 gap-1 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                              onClick={(t) => {
                                t.preventDefault();
                                eC(e.id);
                              }}
                            >
                              <CheckCircle className="w-3 h-3" />
                              Mark Paid
                            </Button>
                          )}
                          {e.status === "PAID" && (
                            <>
                              <a
                                href={`/billing/receipts/${e.id}`}
                                target="_blank"
                                title="Download receipt"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Button variant="ghost" size="icon" className="h-7 w-7">
                                  <DownloadSimple size={14} />
                                </Button>
                              </a>
                              <Link
                                href={`/payments/${e.id}`}
                                className="text-xs text-blue-600 hover:underline"
                                onClick={(e) => e.stopPropagation()}
                              >
                                View →
                              </Link>
                            </>
                          )}
                          {e.status !== "OVERDUE" &&
                            e.status !== "PENDING" &&
                            e.status !== "PAID" && (
                              <Link
                                href={`/payments/${e.id}`}
                                className="text-xs text-blue-600 hover:underline"
                                onClick={(e) => e.stopPropagation()}
                              >
                                View →
                              </Link>
                            )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Dialog
        open={!!K}
        onOpenChange={(e) => {
          if (!e) {
            W(null);
            et(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {K?.mode === "bulk"
                ? `Mark ${B.size} Payment${B.size !== 1 ? "s" : ""} as Paid`
                : "Mark Payment as Paid"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Payment Method *</Label>
              <Select value={_X} onValueChange={J}>
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="CARD">Card</SelectItem>
                  <SelectItem value="CHEQUE">Cheque (PDC)</SelectItem>
                </SelectContent>
              </Select>
              {K?.mode === "bulk" && (
                <p className="text-xs text-muted-foreground">Applied to all selected payments.</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Date Paid</Label>
              <Input type="date" value={paidOn} onChange={(e) => setPaidOn(e.target.value)} />
            </div>
            {ee && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {ee}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                W(null);
                et(null);
              }}
              disabled={Y}
            >
              Cancel
            </Button>
            <Button
              onClick={eM}
              disabled={Y || !_X || !paidOn}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {Y ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Saving..."}
                </>
              ) : (
                "Mark Paid"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!bulkConfirm}
        title="Remove money received?"
        description={bulkConfirm?.message ?? ""}
        confirmLabel={bulkConfirm?.status === "OVERDUE" ? "Mark Overdue" : "Mark Pending"}
        onConfirm={() => {
          const status = bulkConfirm?.status;
          setBulkConfirm(null);
          if (status) {
            applyBulkStatus(status);
          }
        }}
        onCancel={() => setBulkConfirm(null)}
      />
    </div>
  );
}
