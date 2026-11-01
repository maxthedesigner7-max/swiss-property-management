"use client";
// Reconstructed from the production build (module 143044).
import {
  Buildings,
  CalendarDots,
  CaretDown,
  CheckCircle,
  CircleNotch,
  Clock,
  DownloadSimple,
  FileText,
  MagnifyingGlass,
  PencilSimple,
  User,
  Warning,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
function CP(e) {
  return e
    ? new Date(e).toLocaleDateString("en-AE", { day: "2-digit", month: "short", year: "numeric" })
    : "—";
}
function f(e) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 0,
  }).format(e);
}
const j = "swiss-hosting-contract-host-details";
const N = {
  ACTIVE: {
    label: "Active",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
    cls: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/40",
  },
  REGISTERED: {
    label: "Registered",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
    cls: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/40",
  },
  DRAFT: {
    label: "Not Registered",
    icon: <Clock className="w-3.5 h-3.5" />,
    cls: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/40",
  },
  EXPIRED: {
    label: "Expired",
    icon: <Warning className="w-3.5 h-3.5" />,
    cls: "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/40",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: <Warning className="w-3.5 h-3.5" />,
    cls: "text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700",
  },
};
/** Marks a contract that was edited by hand (its PDF prints the saved version). */
function EditedBadge() {
  return (
    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-zinc-900 dark:text-zinc-100" title="Edited by hand: the PDF prints the saved version">
      Edited
    </span>
  );
}
async function v(e, t) {
  const a = await fetch(e);
  if (!a.ok) {
    throw Error(await a.text());
  }
  const r = await a.blob();
  const disposition = a.headers.get("Content-Disposition");
  const match = disposition?.match(/filename="?([^";]+)"?/);
  const filename = match?.[1] || t;
  const s = document.createElement("a");
  s.href = URL.createObjectURL(r);
  s.download = filename;
  document.body.appendChild(s);
  s.click();
  s.remove();
  URL.revokeObjectURL(s.href);
}
function CK({ lease, onCollapse }) {
  const [m, x] = useState(false);
  const [w, y] = useState(false);
  const [z, C] = useState(false);
  const [D, E] = useState(null);
  const [L, S] = useState(false);
  const [A, R] = useState("");
  const [F, T] = useState("");
  const [V, H] = useState("");
  const [hostContact, setHostContact] = useState("");
  const I = N[lease.ejariRegistration?.status ?? "DRAFT"];
  const edited = lease.editedContracts ?? {};
  const X = async (t, a?) => {
    const r = t === "monthly" ? x : t === "yearly" ? y : C;
    r(true);
    E(null);
    try {
      const r = a ? `?${new URLSearchParams(a).toString()}` : "";
      const s = `/api/contracts/${lease.id}/${t}${r}`;
      const n = `CTR-${lease.id.slice(0, 8).toUpperCase()}`;
      const i =
        t === "monthly"
          ? `hosting-contract-${n}.pdf`
          : t === "yearly"
            ? `annual-agreement-${n}-Y.pdf`
            : `tasdeeq-${lease.ejariRegistration?.ejariNumber ?? lease.ejariRegistration?.tawtheeqNumber ?? n}.pdf`;
      await v(s, i);
    } catch (e) {
      E(e instanceof Error ? e.message : "Failed to generate PDF");
    } finally {
      r(false);
    }
  };
  const U = async () => {
    try {
      localStorage.setItem(j, JSON.stringify({ fullName: A, nationality: F, emiratesId: V, contactNumber: hostContact }));
    } catch {}
    S(false);
    await X("monthly", { hostFullName: A, hostNationality: F, hostEmiratesId: V, hostContactNumber: hostContact });
  };
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              {lease.tenant.firstName} {lease.tenant.lastName}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
              {lease.tenant.email ?? "—"}
            </p>
          </div>
        </div>
        <button
          onClick={onCollapse}
          className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors mt-0.5 flex-shrink-0"
          title="Collapse"
        >
          <CaretDown className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 px-5 py-4 text-sm border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5 flex items-center gap-1">
            <Buildings className="w-3 h-3" />
            {" Property / Unit"}
          </p>
          <p className="font-medium text-zinc-800 dark:text-zinc-200">{lease.unit.property.name}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {"Unit "}
            {lease.unit.unitNumber}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5 flex items-center gap-1">
            <CalendarDots className="w-3 h-3" />
            {" Lease Period"}
          </p>
          <p className="font-medium text-zinc-800 dark:text-zinc-200">{CP(lease.startDate)}</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {"→ "}
            {lease.endDate ? CP(lease.endDate) : "Open-ended"}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Monthly Rent</p>
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">{f(lease.rentAmount)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Tasdeeq / Ejari</p>
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${I.cls}`}
          >
            {I.icon} {I.label}
          </span>
          {lease.ejariRegistration?.ejariNumber && (
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-1">
              {lease.ejariRegistration.ejariNumber}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <div className="flex-1 min-w-[240px] bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-lg p-4">
          <div className="flex items-start gap-2 mb-3">
            <FileText className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-300">
                Monthly Hosting Contract
                {edited.hosting && <EditedBadge />}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                Swiss Properties hosting agreement — confirm the signing host's details, then
                generate.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={`/contracts/${lease.id}/edit?kind=hosting`}>
              <PencilSimple className="w-3.5 h-3.5" />
              Edit contract
            </Link>
          </Button>
          <Button
            size="sm"
            className="gap-1.5 flex-1"
            onClick={() => {
              try {
                const e = localStorage.getItem(j);
                const t = e ? JSON.parse(e) : null;
                R(t?.fullName ?? "");
                T(t?.nationality ?? "");
                H(t?.emiratesId ?? "");
                setHostContact(t?.contactNumber ?? "");
              } catch {
                R("");
                T("");
                H("");
                setHostContact("");
              }
              // An edited contract already holds the host's details: print it as saved.
              if (edited.hosting) {
                X("monthly");
                return;
              }
              S(true);
            }}
            disabled={m}
          >
            {m ? (
              <>
                <CircleNotch className="w-3.5 h-3.5 animate-spin" />
                {" Generating…"}
              </>
            ) : (
              <>
                <DownloadSimple className="w-3.5 h-3.5" />
                {" Generate & Download"}
              </>
            )}
          </Button>
          </div>
        </div>
        <div className="flex-1 min-w-[240px] bg-brand-50 dark:bg-brand-950/20 border border-brand-200 dark:border-brand-900/40 rounded-lg p-4">
          <div className="flex items-start gap-2 mb-3">
            <FileText className="w-5 h-5 text-brand-600 dark:text-brand-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-brand-900 dark:text-brand-300">
                Annual Tenancy Agreement
                {edited.tenancy && <EditedBadge />}
              </p>
              <p className="text-xs text-brand-700 dark:text-brand-400 mt-0.5">
                Fixed 12-month contract with annual rent total, monthly installment breakdown, and
                90-day notice clause.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={`/contracts/${lease.id}/edit?kind=tenancy`}>
              <PencilSimple className="w-3.5 h-3.5" />
              Edit contract
            </Link>
          </Button>
          <Button
            size="sm"
            className="gap-1.5 flex-1"
            onClick={() => X("yearly")}
            disabled={w}
          >
            {w ? (
              <>
                <CircleNotch className="w-3.5 h-3.5 animate-spin" />
                {" Generating…"}
              </>
            ) : (
              <>
                <DownloadSimple className="w-3.5 h-3.5" />
                {" Generate & Download"}
              </>
            )}
          </Button>
          </div>
        </div>
        <div className="flex-1 min-w-[260px] bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-lg p-4">
          <div className="flex items-start gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                Tasdeeq Certificate
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                Annual registration certificate. Includes Ejari/Tawtheeq number, validity dates, and
                stamp.
                {lease.ejariRegistration?.ejariNumber || lease.ejariRegistration?.tawtheeqNumber
                  ? ""
                  : " (Will show as DRAFT — register Ejari first to populate the number.)"}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 gap-1.5 w-full"
            onClick={() => X("tasdeeq")}
            disabled={z}
          >
            {z ? (
              <>
                <CircleNotch className="w-3.5 h-3.5 animate-spin" />
                {" Generating…"}
              </>
            ) : (
              <>
                <DownloadSimple className="w-3.5 h-3.5" />
                {" Generate & Download"}
              </>
            )}
          </Button>
        </div>
      </div>
      {D && (
        <p className="mx-5 mb-4 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded px-3 py-2">
          {D}
        </p>
      )}
      <Dialog open={L} onOpenChange={S}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Host (First Party) Details</DialogTitle>
            <DialogDescription>
              Printed on the hosting contract as the signing host. Last-used values are pre-filled
              from this device.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label htmlFor="contract-generator-full-name" className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">
                Full Name
              </label>
              <Input id="contract-generator-full-name"
                value={A}
                onChange={(e) => R(e.target.value)}
                placeholder="e.g. Ahmed Al Suwaidi"
              />
            </div>
            <div>
              <label htmlFor="contract-generator-nationality" className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">
                Nationality
              </label>
              <Input id="contract-generator-nationality" value={F} onChange={(e) => T(e.target.value)} placeholder="e.g. UAE" />
            </div>
            <div>
              <label htmlFor="contract-generator-emirates-id" className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">
                Emirates ID
              </label>
              <Input id="contract-generator-emirates-id"
                value={V}
                onChange={(e) => H(e.target.value)}
                placeholder="e.g. 784-XXXX-XXXXXXX-X"
              />
            </div>
            <div>
              <label htmlFor="contract-generator-contact" className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1 block">
                Contact number
              </label>
              <Input id="contract-generator-contact"
                value={hostContact}
                onChange={(e) => setHostContact(e.target.value)}
                placeholder="Leave empty to use the company phone"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => S(false)}>
              Cancel
            </Button>
            <Button
              className="gap-1.5"
              onClick={U}
              disabled={m}
            >
              {m ? (
                <>
                  <CircleNotch className="w-3.5 h-3.5 animate-spin" />
                  {" Generating…"}
                </>
              ) : (
                <>
                  <DownloadSimple className="w-3.5 h-3.5" />
                  {" Generate PDF"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export function ContractGenerator() {
  const [e, s] = useState([]);
  const [n, i] = useState(true);
  const [d, o] = useState("");
  const [m, x] = useState("ALL");
  const [u, h] = useState(new Set());
  const g = useCallback(async () => {
    i(true);
    try {
      const e = await fetch("/api/contracts/leases");
      const t = await e.json();
      s(Array.isArray(t) ? t : []);
    } catch {
      s([]);
    } finally {
      i(false);
    }
  }, []);
  useEffect(() => {
    !(async function () {
      await g();
    })();
  }, [g]);
  const CCP = e.filter((e) => {
    if (m !== "ALL" && e.status !== m) {
      return false;
    }
    if (!d) {
      return true;
    }
    const t = d.toLowerCase();
    return (
      `${e.tenant.firstName} ${e.tenant.lastName}`.toLowerCase().includes(t) ||
      (e.tenant.email ?? "").toLowerCase().includes(t) ||
      e.unit.property.name.toLowerCase().includes(t) ||
      e.unit.unitNumber.toLowerCase().includes(t) ||
      (e.ejariRegistration?.ejariNumber ?? "").toLowerCase().includes(t)
    );
  });
  const j = (e) =>
    h((t) => {
      const a = new Set(t);
      if (a.has(e)) {
        a.delete(e);
      } else {
        a.add(e);
      }
      return a;
    });
  return (
    <div className="flex-1 p-6 space-y-5 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <FileText className="w-6 h-6 text-brand-600 dark:text-brand-400" />
          Contract Generator
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Select a lease to generate a Monthly Hosting Contract or a Tasdeeq / Ejari certificate.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input
            className="pl-9"
            placeholder="Search tenant, property, Ejari #…"
            value={d}
            onChange={(e) => o(e.target.value)}
          />
        </div>
        {["ALL", "ACTIVE", "EXPIRED", "TERMINATED"].map((e) => (
          <button
            key={e}
            onClick={() => x(e)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${m === e ? "bg-brand-500 text-zinc-950" : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
          >
            {e === "ALL" ? "All Leases" : e.charAt(0) + e.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
      {n ? (
        <div className="space-y-3">
          {[undefined, undefined, undefined].map((e, a) => (
            <div key={a} className="h-36 bg-zinc-200 dark:bg-zinc-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : CCP.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-400 dark:text-zinc-500">
          <FileText className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">No leases match your filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {CCP.map((e) =>
            u.has(e.id) ? (
              <CK key={e.id} lease={e} onCollapse={() => j(e.id)} />
            ) : (
              <button
                key={e.id}
                onClick={() => j(e.id)}
                className="w-full text-left bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-sm transition-all px-5 py-3.5 flex items-center gap-4"
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {e.tenant.firstName} {e.tenant.lastName}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {e.unit.property.name}
                    {" · Unit "}
                    {e.unit.unitNumber}
                    {" · "}
                    {f(e.rentAmount)}/mo
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full border ${e.status === "ACTIVE" ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"}`}
                  >
                    {e.status}
                  </span>
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">Click to expand</span>
                </div>
              </button>
            ),
          )}
        </div>
      )}
      <p className="text-xs text-zinc-400 dark:text-zinc-500 pt-2">
        {"Showing "}
        {CCP.length}
        {" of "}
        {e.length}
        {" leases"}
      </p>
    </div>
  );
}
