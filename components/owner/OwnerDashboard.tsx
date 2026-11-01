"use client";
// Reconstructed from the production build (module 858156).
import {
  ArrowSquareOut,
  Buildings,
  CaretDown,
  CaretUp,
  CheckCircle,
  CircleNotch,
  Clock,
  FileArrowDown,
  FileText,
  House,
  SignOut,
  TrendUp,
  Warning,
  XCircle,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { clearServiceWorkerCaches } from "@/lib/client-cache";
function Z(e) {
  return `AED ${e.toLocaleString("en-AE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}
const A = {
  PAID: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  OVERDUE: "bg-red-100 text-red-700",
};
const E = [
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
const V = new Date().getFullYear();
const M = Array.from({ length: 5 }, (e, a) => V - a);
export function OwnerDashboard() {
  const e = useRouter();
  const [d, o] = useState(null);
  const [j, N] = useState(true);
  const [H, w] = useState(null);
  const [F, L] = useState(String(new Date().getMonth() + 1));
  const [C, R] = useState(String(V));
  const [S, D] = useState("");
  const [k, P] = useState(false);
  const [O, $] = useState("dashboard");
  const [T, I] = useState([]);
  const [U, _] = useState(false);
  const [B, z] = useState([]);
  const [J, W] = useState(false);
  const [G, Y] = useState("PENDING");
  async function q() {
    await clearServiceWorkerCaches();
    await fetch("/api/owner/logout", { method: "POST" });
    e.push("/owner/login");
  }
  useEffect(() => {
    !(async function () {
      try {
        const a = await fetch("/api/owner/portfolio");
        if (a.status === 401) {
          return void e.push("/owner/login");
        }
        const t = await a.json();
        if (t) {
          o(t);
          if (t.properties?.length > 0) {
            D(t.properties[0].id);
          }
        }
      } finally {
        N(false);
      }
    })();
  }, [e]);
  const X = async () => {
    _(true);
    try {
      const e = await fetch("/api/owner/documents");
      const a = await e.json();
      I(Array.isArray(a) ? a : []);
    } finally {
      _(false);
    }
  };
  const K = async (e) => {
    W(true);
    try {
      const a = await fetch(`/api/owner/expenses?status=${e}`);
      const t = await a.json();
      z(Array.isArray(t) ? t : []);
    } finally {
      W(false);
    }
  };
  useEffect(() => {
    !(async function () {
      if (O === "documents" && T.length === 0) {
        await X();
      }
      if (O === "expenses") {
        await K(G);
      }
    })();
  }, [O]);
  useEffect(() => {
    !(async function () {
      if (O === "expenses") {
        await K(G);
      }
    })();
  }, [G]);
  const Q = async (e, a) => {
    await fetch(`/api/owner/expenses/${e}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision: a }),
    });
    K(G);
  };
  async function ee() {
    if (S) {
      P(true);
      try {
        const e = `/api/accounting/statement?propertyId=${S}&month=${F}&year=${C}`;
        const a = await fetch(e);
        if (!a.ok) {
          return void alert("Failed to generate statement");
        }
        const t = await a.blob();
        const l = document.createElement("a");
        l.href = URL.createObjectURL(t);
        const r = d?.properties.find((e) => e.id === S)?.name ?? "property";
        l.download = `statement-${r}-${E[parseInt(F) - 1]}-${C}.pdf`;
        l.click();
        URL.revokeObjectURL(l.href);
      } finally {
        P(false);
      }
    }
  }
  if (j) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <CircleNotch className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }
  if (!d) {
    return null;
  }
  const { owner, kpis, properties, recentPayments } = d;
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Buildings className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                {owner.company ?? `${owner.firstName} ${owner.lastName}`}
              </span>
              <span className="text-xs text-gray-400 ml-2">Investor Portal</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <nav className="hidden sm:flex gap-1">
              {[
                { id: "dashboard", label: "Portfolio" },
                { id: "documents", label: "Documents" },
                { id: "expenses", label: "Expenses" },
              ].map((e) => (
                <button
                  key={e.id}
                  onClick={() => $(e.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${O === e.id ? "bg-blue-50 text-blue-700" : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"}`}
                >
                  {e.label}
                </button>
              ))}
            </nav>
            <button
              onClick={q}
              className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors"
            >
              <SignOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
        <div className="sm:hidden flex border-t border-gray-100 dark:border-gray-800">
          {[
            { id: "dashboard", label: "Portfolio" },
            { id: "documents", label: "Documents" },
            { id: "expenses", label: "Expenses" },
          ].map((e) => (
            <button
              key={e.id}
              onClick={() => $(e.id)}
              className={`flex-1 py-2.5 text-xs font-medium transition-colors ${O === e.id ? "text-blue-700 border-b-2 border-blue-600" : "text-gray-500 dark:text-gray-400"}`}
            >
              {e.label}
            </button>
          ))}
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {O === "documents" && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Property Documents</h2>
            {U ? (
              <div className="animate-pulse space-y-3">
                {[undefined, undefined, undefined].map((e, t) => (
                  <div key={t} className="h-14 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                ))}
              </div>
            ) : T.length === 0 ? (
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 py-16 text-center">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">No documents available</p>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
                {T.map((e) => (
                  <div key={e.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{e.name}</p>
                      <p className="text-xs text-gray-400">
                        {e.property?.name ?? "—"}
                        {" · "}
                        {e.type}
                        {" ·"}{" "}
                        {new Date(e.createdAt).toLocaleDateString("en-AE", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <a
                      href={e.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 flex-shrink-0"
                    >
                      <ArrowSquareOut className="w-3.5 h-3.5" />
                      Open
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {O === "expenses" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Expense Approvals</h2>
              <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                {["PENDING", "APPROVED", "REJECTED"].map((e) => (
                  <button
                    key={e}
                    onClick={() => Y(e)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${G === e ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 shadow-sm" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            {J ? (
              <div className="animate-pulse space-y-3">
                {[undefined, undefined, undefined].map((e, t) => (
                  <div key={t} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                ))}
              </div>
            ) : B.length === 0 ? (
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 py-16 text-center">
                <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">
                  {"No "}
                  {G.toLowerCase()}
                  {" expenses"}
                </p>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
                {B.map((e) => (
                  <div key={e.id} className="flex items-center gap-3 px-4 py-3">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${e.approvalStatus === "APPROVED" ? "bg-green-50" : e.approvalStatus === "REJECTED" ? "bg-red-50" : "bg-yellow-50"}`}
                    >
                      {e.approvalStatus === "APPROVED" ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : e.approvalStatus === "REJECTED" ? (
                        <XCircle className="w-4 h-4 text-red-500" />
                      ) : (
                        <Clock className="w-4 h-4 text-yellow-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{e.description}</p>
                      <p className="text-xs text-gray-400">
                        {e.property.name}
                        {" · "}
                        {e.category.replace(/_/g, " ")}
                        {" ·"}{" "}
                        {new Date(e.date).toLocaleDateString("en-AE", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {e.vendor ? ` \xb7 ${e.vendor}` : ""}
                      </p>
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm flex-shrink-0">
                      {Z(Number(e.amount))}
                    </span>
                    {e.approvalStatus === "PENDING" && (
                      <div className="flex gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => Q(e.id, "APPROVED")}
                          className="px-2.5 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => Q(e.id, "REJECTED")}
                          className="px-2.5 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {O === "dashboard" && (
          <>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {"Welcome back, "}
                {owner.firstName}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                {new Date().toLocaleDateString("en-AE", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                {
                  label: "Properties",
                  value: String(kpis.totalProperties),
                  icon: Buildings,
                  color: "text-blue-600 bg-blue-50",
                },
                {
                  label: "Occupancy",
                  value: `${kpis.occupancyRate}%`,
                  icon: House,
                  color: "text-green-600 bg-green-50",
                },
                {
                  label: "Monthly Rent",
                  value: Z(kpis.totalMonthlyRent),
                  icon: TrendUp,
                  color: "text-indigo-600 bg-indigo-50",
                },
                {
                  label: "Collected",
                  value: Z(kpis.collectedThisMonth),
                  icon: CheckCircle,
                  color: "text-emerald-600 bg-emerald-50",
                },
                {
                  label: "Outstanding",
                  value: Z(kpis.outstandingThisMonth),
                  icon: Warning,
                  color: "text-orange-600 bg-orange-50",
                },
              ].map((e) => (
                <div key={e.label} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                  <div className={`inline-flex p-2 rounded-lg mb-3 ${e.color}`}>
                    <e.icon className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{e.label}</p>
                  <p className="font-bold text-gray-900 dark:text-gray-100 mt-0.5 text-sm leading-tight">{e.value}</p>
                </div>
              ))}
            </div>
            {kpis.totalMonthlyRent > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Revenue This Month</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Collected vs. expected rent</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{Z(kpis.collectedThisMonth)}</p>
                    <p className="text-xs text-gray-400">
                      {"of "}
                      {Z(kpis.totalMonthlyRent)}
                      {" expected"}
                    </p>
                  </div>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${kpis.collectedThisMonth >= kpis.totalMonthlyRent ? "bg-emerald-500" : kpis.collectedThisMonth / kpis.totalMonthlyRent >= 0.5 ? "bg-blue-500" : "bg-orange-400"}`}
                    style={{
                      width: `${Math.min(100, kpis.totalMonthlyRent > 0 ? Math.round((kpis.collectedThisMonth / kpis.totalMonthlyRent) * 100) : 0)}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                  <span>
                    {kpis.totalMonthlyRent > 0
                      ? Math.round((kpis.collectedThisMonth / kpis.totalMonthlyRent) * 100)
                      : 0}
                    % collected
                  </span>
                  {kpis.outstandingThisMonth > 0 && (
                    <span className="text-orange-500 font-medium">
                      {Z(kpis.outstandingThisMonth)}
                      {" outstanding"}
                    </span>
                  )}
                </div>
              </div>
            )}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Your Properties</h2>
              <div className="space-y-3">
                {properties.map((e) => (
                  <div
                    key={e.id}
                    className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden"
                  >
                    <div
                      className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      onClick={() => w(H === e.id ? null : e.id)}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-gray-100">{e.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {e.city}
                          {", "}
                          {e.emirate}
                          {" · "}
                          {e.type}
                        </p>
                      </div>
                      <div className="flex items-center gap-6 flex-shrink-0 text-sm mr-4">
                        <div className="text-right">
                          <p className="text-xs text-gray-400">Occupancy</p>
                          <p className="font-semibold text-gray-800 dark:text-gray-200">{e.occupancyRate}%</p>
                          <div className="w-16 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full mt-1 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${e.occupancyRate >= 80 ? "bg-green-500" : e.occupancyRate >= 50 ? "bg-amber-400" : "bg-red-400"}`}
                              style={{ width: `${e.occupancyRate}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400">Monthly Rent</p>
                          <p className="font-semibold text-gray-800 dark:text-gray-200">{Z(e.monthlyRent)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400">Your ShareNetwork</p>
                          <p className="font-semibold text-gray-800 dark:text-gray-200">{e.sharePercent}%</p>
                        </div>
                      </div>
                      {H === e.id ? (
                        <CaretUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <CaretDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    {H === e.id && (
                      <div className="border-t border-gray-100 dark:border-gray-800 p-4">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                          Units
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {e.units.map((e) => (
                            <div
                              key={e.id}
                              className={`rounded-lg p-3 border text-sm ${e.occupied ? "bg-green-50 border-green-200" : "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-800"}`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-gray-800 dark:text-gray-200">
                                  {"Unit "}
                                  {e.unitNumber}
                                </span>
                                <span
                                  className={`text-xs px-1.5 py-0.5 rounded font-medium ${e.occupied ? "bg-green-100 text-green-700" : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"}`}
                                >
                                  {e.occupied ? "Occupied" : "Vacant"}
                                </span>
                              </div>
                              {e.tenant && (
                                <p className="text-xs text-gray-600 dark:text-gray-300">
                                  {e.tenant.firstName} {e.tenant.lastName}
                                </p>
                              )}
                              {e.rentAmount && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{Z(e.rentAmount)}/year</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            {recentPayments.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">This Month's Payments</h2>
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {recentPayments.map((e) => (
                      <div key={e.id} className="flex items-center justify-between px-5 py-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{e.tenant}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{e.unit}</p>
                        </div>
                        <div className="flex items-center gap-4 flex-shrink-0 text-sm">
                          <span
                            className={`text-xs px-2 py-0.5 rounded font-medium ${A[e.status] ?? "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"}`}
                          >
                            {e.status}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400 text-xs">
                            {new Date(e.dueDate).toLocaleDateString("en-AE", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <span className="font-semibold text-gray-900 dark:text-gray-100">{Z(e.amount)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {properties.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Your Payout Summary</h2>
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                  <div className="divide-y divide-gray-100 dark:divide-gray-800">
                    {properties.map((e) => {
                      const t = Math.round(e.monthlyRent * (e.sharePercent / 100));
                      const l = Math.round(
                        recentPayments
                          .filter(
                            (a) => a.status === "PAID" && a.unit.includes(e.name.split(" ")[0]),
                          )
                          .reduce((e, a) => e + a.amount, 0) *
                          (e.sharePercent / 100),
                      );
                      return (
                        <div key={e.id} className="flex items-center justify-between px-5 py-4">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{e.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {e.sharePercent}
                              {"% ownership · "}
                              {e.occupiedUnits}/{e.totalUnits}
                              {" units occupied"}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                              {Z(t)}
                              <span className="text-xs text-gray-400 font-normal">
                                /mo expected
                              </span>
                            </p>
                            <p className="text-xs text-emerald-600 mt-0.5 font-medium">
                              {Z(l)}
                              {" collected"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between px-5 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-800">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Total your share</p>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {Z(
                        properties.reduce(
                          (e, a) => e + Math.round(a.monthlyRent * (a.sharePercent / 100)),
                          0,
                        ),
                      )}
                      /mo
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">
                Download Owner Statement
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Monthly income & expense report as a PDF.
              </p>
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label htmlFor="owner-dashboard-property" className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Property</label>
                  <select id="owner-dashboard-property"
                    value={S}
                    onChange={(e) => D(e.target.value)}
                    className="h-9 rounded-md border border-gray-300 dark:border-gray-700 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {properties.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="owner-dashboard-month" className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Month</label>
                  <select id="owner-dashboard-month"
                    value={F}
                    onChange={(e) => L(e.target.value)}
                    className="h-9 rounded-md border border-gray-300 dark:border-gray-700 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {E.map((e, t) => (
                      <option key={t + 1} value={String(t + 1)}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="owner-dashboard-year" className="text-xs text-gray-500 dark:text-gray-400 block mb-1">Year</label>
                  <select id="owner-dashboard-year"
                    value={C}
                    onChange={(e) => R(e.target.value)}
                    className="h-9 rounded-md border border-gray-300 dark:border-gray-700 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {M.map((e) => (
                      <option key={e} value={String(e)}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>
                <Button size="sm" className="gap-2 h-9" onClick={ee} disabled={!S || k}>
                  {k ? <CircleNotch className="w-4 h-4 animate-spin" /> : <FileArrowDown className="w-4 h-4" />}
                  {k ? "Generating…" : "Download PDF"}
                </Button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
