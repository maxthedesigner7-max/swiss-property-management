"use client";
// Reconstructed from the production build (module 608733).
import { ArrowsClockwise, CaretDown, CaretRight, MagnifyingGlass, X } from "@phosphor-icons/react";
import { format } from "date-fns";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
const d = {
  CREATE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  UPDATE: "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  DELETE: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  VIEW: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  EXPORT: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  LOGIN: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  LOGOUT: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
};
const u = [
  "All",
  "Property",
  "Tenant",
  "Lease",
  "Payment",
  "User",
  "Expense",
  "Vendor",
  "MaintenanceRequest",
  "WorkOrder",
  "TenantApplication",
  "Document",
];
const m = ["All", "CREATE", "UPDATE", "DELETE", "LOGIN", "LOGOUT", "EXPORT", "VIEW"];
function CH() {
  return (
    <tr className="border-b border-zinc-100 dark:border-zinc-800">
      {[1, 2, 3, 4, 5].map((e) => (
        <td key={e} className="px-4 py-3">
          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  );
}
function CX({ details }) {
  const [n, a] = useState(false);
  if (!details) {
    return <span className="text-zinc-400 dark:text-zinc-500">—</span>;
  }
  const l = JSON.stringify(details);
  return l.length < 60 && Object.keys(details).length <= 2 ? (
    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{l}</span>
  ) : (
    <div>
      <button
        onClick={() => a((e) => !e)}
        className="flex items-center gap-1 text-xs text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300"
      >
        {n ? <CaretDown className="w-3 h-3" /> : <CaretRight className="w-3 h-3" />}
        {n ? "Collapse" : "Expand"}
      </button>
      {n && (
        <pre className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 rounded-lg p-2 max-w-sm overflow-x-auto whitespace-pre-wrap">
          {JSON.stringify(details, null, 2)}
        </pre>
      )}
    </div>
  );
}
export function AuditLogPage() {
  const [e, i] = useState([]);
  const [s, g] = useState(0);
  const [f, b] = useState(1);
  const [CP, w] = useState(true);
  const [k, z] = useState("All");
  const [v, y] = useState("All");
  const [N, j] = useState("");
  const [M, E] = useState("");
  const [A, D] = useState("");
  const L = useRef(null);
  const [S, H] = useState("");
  useEffect(
    () => (
      L.current && clearTimeout(L.current),
      (L.current = setTimeout(() => H(N), 400)),
      () => {
        if (L.current) {
          clearTimeout(L.current);
        }
      }
    ),
    [N],
  );
  const O = useCallback(async () => {
    w(true);
    try {
      const e = new URLSearchParams({ page: String(f), limit: "50" });
      if (k !== "All") {
        e.set("entity", k);
      }
      if (v !== "All") {
        e.set("action", v);
      }
      if (S) {
        e.set("userName", S);
      }
      if (M) {
        e.set("from", M);
      }
      if (A) {
        e.set("to", A);
      }
      const t = await fetch(`/api/audit?${e.toString()}`);
      if (!t.ok) {
        throw Error("Failed to fetch");
      }
      const r = await t.json();
      const n = Array.isArray(r) ? r : (r.data ?? []);
      i(n);
      g(r.total ?? n.length);
    } catch {
      i([]);
      g(0);
    } finally {
      w(false);
    }
  }, [k, v, S, M, A, f]);
  useEffect(() => {
    !(async function () {
      await O();
    })();
  }, [O]);
  const T = k !== "All" || v !== "All" || N || M || A;
  const C = () => {
    z("All");
    y("All");
    j("");
    E("");
    D("");
    b(1);
  };
  const P = Math.ceil(s / 50);
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Audit Log</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {s.toLocaleString()}
            {" records · Page "}
            {f}
            {" of "}
            {Math.max(1, P)}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={O} className="gap-2">
          <ArrowsClockwise className="w-3.5 h-3.5" />
          Refresh
        </Button>
      </div>
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-40">
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              User
            </label>
            <div className="relative">
              <MagnifyingGlass className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
              <input
                type="text"
                value={N}
                onChange={(e) => {
                  j(e.target.value);
                  b(1);
                }}
                placeholder="Search by user…"
                className="pl-8 pr-3 py-1.5 w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
          <div>
            <label htmlFor="audit-log-page-entity" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Entity
            </label>
            <select id="audit-log-page-entity"
              value={k}
              onChange={(e) => {
                z(e.target.value);
                b(1);
              }}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {u.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="audit-log-page-action" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Action
            </label>
            <select id="audit-log-page-action"
              value={v}
              onChange={(e) => {
                y(e.target.value);
                b(1);
              }}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {m.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="audit-log-page-from" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              From
            </label>
            <input id="audit-log-page-from"
              type="date"
              value={M}
              onChange={(e) => {
                E(e.target.value);
                b(1);
              }}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label htmlFor="audit-log-page-to" className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              To
            </label>
            <input id="audit-log-page-to"
              type="date"
              value={A}
              onChange={(e) => {
                D(e.target.value);
                b(1);
              }}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-sm bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          {T && (
            <button
              onClick={C}
              className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 py-1.5"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-800/60 border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-4 py-3 text-left font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                  Timestamp
                </th>
                <th className="px-4 py-3 text-left font-medium text-zinc-600 dark:text-zinc-400">
                  Action
                </th>
                <th className="px-4 py-3 text-left font-medium text-zinc-600 dark:text-zinc-400">
                  Entity
                </th>
                <th className="px-4 py-3 text-left font-medium text-zinc-600 dark:text-zinc-400">
                  User
                </th>
                <th className="px-4 py-3 text-left font-medium text-zinc-600 dark:text-zinc-400">
                  Details
                </th>
              </tr>
            </thead>
            <tbody>
              {CP ? (
                <>
                  {[...Array(8)].map((e, r) => (
                    <CH key={r} />
                  ))}
                </>
              ) : e.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-zinc-400 dark:text-zinc-500">
                      <svg
                        className="w-10 h-10"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
                        />
                      </svg>
                      <p className="text-sm">No audit log entries found</p>
                      {T && (
                        <button
                          onClick={C}
                          className="text-brand-600 dark:text-brand-400 text-sm underline"
                        >
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                e.map((e) => (
                  <tr
                    key={e.id}
                    className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors"
                  >
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 whitespace-nowrap text-xs">
                      {format(new Date(e.createdAt), "dd MMM yyyy")}
                      <br />
                      <span className="text-zinc-400 dark:text-zinc-500">
                        {format(new Date(e.createdAt), "HH:mm:ss")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${d[e.action] ?? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`}
                      >
                        {e.action}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {e.entity}
                      </span>
                      <br />
                      <span
                        className="text-xs text-zinc-400 dark:text-zinc-500 font-mono bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded"
                        title={e.entityId}
                      >
                        {e.entityId.slice(0, 8)}…
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {e.userName ?? (
                        <span className="text-zinc-400 dark:text-zinc-500 italic text-xs">
                          System
                        </span>
                      )}
                      {e.userId && (
                        <span className="block text-xs text-zinc-400 dark:text-zinc-500 font-mono">
                          {e.userId.slice(0, 8)}…
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <CX details={e.details} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {P > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {"Showing "}
              {(f - 1) * 50 + 1}–{Math.min(50 * f, s)}
              {" of "}
              {s.toLocaleString()}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={f === 1}
                onClick={() => b((e) => e - 1)}
              >
                ← Prev
              </Button>
              <Button variant="outline" size="sm" disabled={f >= P} onClick={() => b((e) => e + 1)}>
                Next →
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
