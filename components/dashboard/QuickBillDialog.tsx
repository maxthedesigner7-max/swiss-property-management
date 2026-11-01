"use client";
// Quick bill: a journal entry with an optional invoice/bill PDF (moved unchanged from DashboardContent; reconstructed from the production build).
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle,
  DownloadSimple,
  Receipt,
  X,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { categoriesForType } from "@/lib/maintenance-categories";
import { localDateInput } from "@/lib/dates";
import { cn, formatCurrency } from "@/lib/utils";
const e2 = () => localDateInput();
export function QuickBillDialog({ open, onClose, onSuccess }) {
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
          <button aria-label="Close"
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
                <label htmlFor="quick-bill-dialog-category" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Category
                </label>
                <select id="quick-bill-dialog-category"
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
                <label htmlFor="quick-bill-dialog-amount" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Amount (AED)
                </label>
                <input id="quick-bill-dialog-amount"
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
                <label htmlFor="quick-bill-dialog-field" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  {s === "EXPENSE" ? "Vendor" : "Billed To"}{" "}
                  <span className="font-normal normal-case text-zinc-400">(optional)</span>
                </label>
                <input id="quick-bill-dialog-field"
                  type="text"
                  value={u}
                  onChange={(e) => m(e.target.value)}
                  placeholder={s === "EXPENSE" ? "e.g. ACME Plumbing" : "e.g. Tenant or payer name"}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                />
              </div>
              <div>
                <label htmlFor="quick-bill-dialog-property" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  {"Property "}
                  <span className="font-normal normal-case text-zinc-400">(optional)</span>
                </label>
                <select id="quick-bill-dialog-property"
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
              <label htmlFor="quick-bill-dialog-description" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                Description
              </label>
              <input id="quick-bill-dialog-description"
                type="text"
                value={f}
                onChange={(e) => y(e.target.value)}
                placeholder="What is this for?"
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
              />
            </div>
            <div>
              <label htmlFor="quick-bill-dialog-date" className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                Date
              </label>
              <input id="quick-bill-dialog-date"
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
