"use client";
// Record a payment from the dashboard (moved unchanged from DashboardContent; reconstructed from the production build).
import {
  CheckCircle,
  CreditCard,
  X,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { localDateInput } from "@/lib/dates";
import { cn, formatCurrency } from "@/lib/utils";
const eJ = () => localDateInput();
const eQ = () => {
  const e = new Date();
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-01`;
};
export function RecordPaymentDialog({ open, onClose, onSuccess }) {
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
  // Escape closes the dialog, as it does in the app's other dialogs.
  useEffect(() => {
    if (!open) {
      return;
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);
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
            <div className="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-950/40 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-brand-600 dark:text-brand-400" />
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
          <button aria-label="Close"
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
                className="px-4 py-2 rounded-lg text-sm font-medium bg-brand-500 text-zinc-950 hover:bg-brand-400 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={M} className="px-6 py-5 space-y-4">
            <div>
              <label htmlFor="record-payment-dialog-tenant-lease" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                Tenant / Lease
              </label>
              <select id="record-payment-dialog-tenant-lease"
                value={d}
                onChange={(e) => u(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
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
                <label htmlFor="record-payment-dialog-amount" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Amount (AED)
                </label>
                <input id="record-payment-dialog-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={m}
                  onChange={(e) => x(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label htmlFor="record-payment-dialog-status" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Status
                </label>
                <select id="record-payment-dialog-status"
                  value={h}
                  onChange={(e) => CP(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="PAID">Paid</option>
                  <option value="PARTIAL">Partial</option>
                  <option value="PENDING">Pending</option>
                </select>
              </div>
            </div>
            {h === "PARTIAL" && (
              <div>
                <label htmlFor="record-payment-dialog-amount-received" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Amount Received (AED)
                </label>
                <input id="record-payment-dialog-amount-received"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={b}
                  onChange={(e) => g(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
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
                <label htmlFor="record-payment-dialog-due-date" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Due Date
                </label>
                <input id="record-payment-dialog-due-date"
                  type="date"
                  value={f}
                  onChange={(e) => v(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              {(h === "PAID" || h === "PARTIAL") && (
                <div>
                  <label htmlFor="record-payment-dialog-paid-date" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                    Paid Date
                  </label>
                  <input id="record-payment-dialog-paid-date"
                    type="date"
                    value={y}
                    onChange={(e) => j(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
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
                          ? "bg-brand-500 border-brand-500 text-zinc-950"
                          : "border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-brand-400 hover:text-brand-600",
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
              <label htmlFor="record-payment-dialog-notes" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                {"Notes "}
                <span className="font-normal normal-case text-zinc-400">(optional)</span>
              </label>
              <textarea id="record-payment-dialog-notes"
                value={w}
                onChange={(e) => A(e.target.value)}
                rows={2}
                placeholder="e.g. Cash received at office, receipt #123"
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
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
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-brand-500 text-zinc-950 hover:bg-brand-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
