"use client";
// Reconstructed from the production build (module 296331).
import { ArrowLeft, DownloadSimple, FileText, UploadSimple } from "@phosphor-icons/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
const c = `leaseId,amount,dueDate,status,method,notes,paidDate
LEASE_ID_HERE,2800,2026-06-01,PENDING,BANK_TRANSFER,June rent,
`;
export function BulkImportPage() {
  const e = useRef(null);
  const [o, m] = useState([]);
  const [x, u] = useState(null);
  const [h, CP] = useState(false);
  const [b, v] = useState(null);
  async function f() {
    if (o.length !== 0) {
      CP(true);
      v(null);
      try {
        const e = o.map((e) => ({
          leaseId: e.leaseId ?? "",
          amount: e.amount ?? "",
          dueDate: e.dueDate ?? "",
          status: e.status ?? "",
          method: e.method || undefined,
          notes: e.notes || undefined,
          paidDate: e.paidDate || undefined,
        }));
        const t = await fetch("/api/payments/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(e),
        });
        const a = await t.json();
        v(a);
      } catch {
        v({ imported: 0, errors: ["Network error. Please try again."] });
      } finally {
        CP(false);
      }
    }
  }
  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Link
          href="/payments"
          className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Payments
        </Link>
        <span className="text-zinc-300 dark:text-zinc-700">/</span>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Import Payments</h1>
      </div>
      <div className="space-y-6">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
              1
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                Download Template
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
                Download the CSV template and fill in your payment data. Required columns: leaseId,
                amount, dueDate, status. Optional: method, notes, paidDate (for PAID rows; the due date is
                used when it is empty).
              </p>
              <Button
                variant="outline"
                onClick={function () {
                  const e = new Blob([c], { type: "text/csv" });
                  const t = URL.createObjectURL(e);
                  const a = document.createElement("a");
                  a.href = t;
                  a.download = "payments_import_template.csv";
                  a.click();
                  URL.revokeObjectURL(t);
                }}
                className="gap-2"
              >
                <DownloadSimple className="w-4 h-4" />
                Download CSV Template
              </Button>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
              2
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">Upload CSV</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
                Select your completed CSV file to preview the data before importing.
              </p>
              <div
                className="border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-lg p-8 text-center hover:border-brand-300 dark:hover:border-brand-700 transition-colors cursor-pointer"
                onClick={() => e.current?.click()}
              >
                <UploadSimple className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                {x ? (
                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{x}</p>
                ) : (
                  <>
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Click to select a CSV file
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">or drag and drop</p>
                  </>
                )}
                <input
                  ref={e}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={function (e) {
                    const t = e.target.files?.[0];
                    if (!t) {
                      return;
                    }
                    u(t.name);
                    v(null);
                    const a = new FileReader();
                    a.onload = (e) => {
                      const t = typeof e.target?.result === "string" ? e.target.result : new TextDecoder().decode(e.target.result ?? new ArrayBuffer(0));
                      try {
                        let e;
                        let a;
                        const r =
                          ((a = (e = t.trim().split("\n").filter(Boolean))[0]
                            .split(",")
                            .map((e) => e.trim())),
                          e.slice(1).map((e) => {
                            const t = e.split(",").map((e) => e.trim());
                            return Object.fromEntries(a.map((e, a) => [e, t[a] ?? ""]));
                          }));
                        m(r);
                      } catch {
                        m([]);
                      }
                    };
                    a.readAsText(t);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        {o.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                3
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-0.5">
                      Preview
                    </h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {o.length}
                      {" row"}
                      {o.length !== 1 ? "s" : ""}
                      {" found"}
                    </p>
                  </div>
                  <FileText className="w-5 h-5 text-zinc-400" />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg overflow-hidden">
                    <thead className="bg-zinc-50 dark:bg-zinc-800">
                      <tr>
                        {["leaseId", "amount", "dueDate", "status", "method", "notes"].map((e) => (
                          <th
                            key={e}
                            className="px-3 py-2 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wide border-b border-zinc-200 dark:border-zinc-700"
                          >
                            {e}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                      {o.map((e, a) => (
                        <tr key={a} className="hover:bg-zinc-50 dark:hover:bg-zinc-800">
                          <td className="px-3 py-2 font-mono text-xs text-zinc-700 dark:text-zinc-300 max-w-[140px] truncate">
                            {e.leaseId ?? ""}
                          </td>
                          <td className="px-3 py-2 text-zinc-700 dark:text-zinc-300">
                            {e.amount ?? ""}
                          </td>
                          <td className="px-3 py-2 text-zinc-700 dark:text-zinc-300">
                            {e.dueDate ?? ""}
                          </td>
                          <td className="px-3 py-2">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${e.status === "PAID" ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400" : e.status === "OVERDUE" ? "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400" : "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400"}`}
                            >
                              {e.status ?? ""}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-zinc-500 dark:text-zinc-400">
                            {e.method ?? ""}
                          </td>
                          <td className="px-3 py-2 text-zinc-500 dark:text-zinc-400 max-w-[160px] truncate">
                            {e.notes ?? ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
        {o.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-400 flex items-center justify-center text-sm font-bold flex-shrink-0">
                4
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">Import</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
                  {"Ready to import "}
                  {o.length}
                  {" row"}
                  {o.length !== 1 ? "s" : ""}. Invalid rows will be skipped and reported.
                </p>
                <Button onClick={f} disabled={h} className="gap-2">
                  <UploadSimple className="w-4 h-4" />
                  {h ? "Importing..." : `Import ${o.length} Row${o.length !== 1 ? "s" : ""}`}
                </Button>
                {b && (
                  <div className="mt-4 space-y-3">
                    {b.imported > 0 && (
                      <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-lg">
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium text-sm">
                          {b.imported}
                          {" payment"}
                          {b.imported !== 1 ? "s" : ""}
                          {" imported successfully."}
                        </span>
                      </div>
                    )}
                    {b.errors.length > 0 && (
                      <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg">
                        <p className="text-red-700 dark:text-red-400 font-medium text-sm mb-2">
                          {b.errors.length}
                          {" error"}
                          {b.errors.length !== 1 ? "s" : ""}:
                        </p>
                        <ul className="space-y-1">
                          {b.errors.map((e, a) => (
                            <li key={a} className="text-red-600 dark:text-red-400 text-xs">
                              {"• "}
                              {e}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
