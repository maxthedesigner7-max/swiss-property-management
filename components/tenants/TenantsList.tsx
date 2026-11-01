"use client";
// Reconstructed from the production build (module 482312).
import {
  ArrowsDownUp,
  Buildings,
  CalendarX,
  CheckSquare,
  DoorOpen,
  DownloadSimple,
  Envelope,
  MagnifyingGlass,
  PaperPlaneTilt,
  Phone,
  Plus,
  Square,
  Users,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { AnimateIn } from "@/components/ui/animate-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatTile, type StatTone } from "@/components/ui/stat-tile";
import { formatCurrency, getInitials } from "@/lib/utils";
function A({ current, previous }) {
  if (undefined === previous) {
    return null;
  }
  const l = current - previous;
  if (l === 0) {
    return <span className="text-xs text-muted-foreground">Same as last month</span>;
  }
  const n = l > 0 ? "text-emerald-600" : "text-red-600";
  return (
    <span className={`text-xs ${n}`}>
      {l > 0 ? "+" : ""}
      {l}
      {" vs last month"}
    </span>
  );
}
function CW({
  icon,
  value,
  label,
  previous,
  tone,
  index,
}: {
  icon: ReactNode;
  value: number | string;
  label: string;
  /** Last month's figure; shown as a change when given. */
  previous?: number;
  tone: StatTone;
  index: number;
}) {
  const current = typeof value == "number" ? value : Number(value);
  return (
    <StatTile
      index={index}
      tone={tone}
      icon={icon}
      label={label}
      value={current}
      sub={undefined !== previous ? <A current={current} previous={previous} /> : null}
    />
  );
}
export function TenantsList() {
  const [e, A] = useState([]);
  const [y, V] = useState(null);
  const [z, Z] = useState("");
  const [L, k] = useState("ALL");
  const [M, H] = useState(true);
  const [C, S] = useState("name");
  const [F, T] = useState("asc");
  const [I, D] = useState(new Set());
  const [P, R] = useState(false);
  const [B, $] = useState("");
  const [U, O] = useState("");
  const [q, _] = useState(false);
  const [W, _X] = useState(null);
  const [G, J] = useState("email");
  const [K, Q] = useState(false);
  const [Y, ee] = useState(null);
  useEffect(() => {
    !(async function () {
      H(true);
      const e = new URLSearchParams();
      if (z) {
        e.set("search", z);
      }
      e.set("compare", "1");
      try {
        const a = await fetch(`/api/tenants?${e.toString()}`);
        const t = await a.json();
        A(Array.isArray(t) ? t : (t?.data ?? []));
        V(t?.comparison ?? null);
      } catch {
        A([]);
        V(null);
      } finally {
        H(false);
      }
    })();
  }, [z]);
  const ea = new Date();
  const et = new Date(ea.getTime() + 5184e6);
  const el = e.length;
  const en = e.filter((e) => e.leases.some((e) => e.status === "ACTIVE")).length;
  const er = e.filter((e) =>
    e.leases.some((e) => {
      if (e.status !== "ACTIVE" || !e.endDate) {
        return false;
      }
      const a = new Date(e.endDate);
      return a >= ea && a <= et;
    }),
  ).length;
  const es = e.filter((e) => !e.leases.some((e) => e.status === "ACTIVE")).length;
  const ei = e
    .filter((e) =>
      L === "ACTIVE"
        ? e.leases.some((e) => e.status === "ACTIVE")
        : L !== "NO_LEASE" || !e.leases.some((e) => e.status === "ACTIVE"),
    )
    .sort((e, a) => {
      const t = F === "asc" ? 1 : -1;
      if (C === "name") {
        return t * `${e.firstName} ${e.lastName}`.localeCompare(`${a.firstName} ${a.lastName}`);
      }
      if (C === "property") {
        const l = e.leases.find((e) => e.status === "ACTIVE")?.unit.property.name ?? "";
        const n = a.leases.find((e) => e.status === "ACTIVE")?.unit.property.name ?? "";
        return t * l.localeCompare(n);
      }
      return C === "rent"
        ? t *
            (Number(e.leases.find((e) => e.status === "ACTIVE")?.rentAmount ?? 0) -
              Number(a.leases.find((e) => e.status === "ACTIVE")?.rentAmount ?? 0))
        : 0;
    });
  function ec(e) {
    const a = e && e.size > 0 ? ei.filter((a) => e.has(a.id)) : ei;
    const t = [["Name", "Email", "Phone", "Property", "Unit", "Rent", "Status"]];
    for (let e of a) {
      const a = e.leases.find((e) => e.status === "ACTIVE");
      t.push([
        `${e.firstName} ${e.lastName}`,
        e.email ?? "",
        e.phone ?? "",
        a?.unit.property.name ?? "",
        a?.unit.unitNumber ?? "",
        a ? String(a.rentAmount) : "",
        a ? "Active" : "No Lease",
      ]);
    }
    const l = t.map((e) => e.map((e) => `"${e.replace(/"/g, '""')}"`).join(",")).join("\n");
    const n = document.createElement("a");
    n.href = URL.createObjectURL(new Blob([l], { type: "text/csv" }));
    n.download = e && e.size > 0 ? "tenants-selected.csv" : "tenants.csv";
    n.click();
    URL.revokeObjectURL(n.href);
  }
  async function ed() {
    if (B.trim() && U.trim()) {
      _(true);
      try {
        const e = await fetch("/api/tenants/mass-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tenantIds: Array.from(I), subject: B, body: U }),
        });
        if (e.ok) {
          const a = await e.json();
          _X({ sent: a.sent, failed: a.failed });
        }
      } finally {
        _(false);
      }
    }
  }
  function eo() {
    R(false);
    _X(null);
    if (W?.sent) {
      D(new Set());
    }
  }
  async function em() {
    Q(true);
    ee(null);
    try {
      const e = await fetch("/api/tenants/remind", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantIds: [...I], channel: G }),
      });
      const a = await e.json();
      ee({ sent: a.sent ?? 0, failed: a.failed ?? 0, errors: a.errors ?? [] });
    } catch {
      ee({ sent: 0, failed: I.size, errors: ["Network error — please try again."] });
    } finally {
      Q(false);
    }
  }
  return (
    <div className="flex-1 p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <CW
          index={0}
          tone="blue"
          icon={<Users weight="duotone" />}
          value={el}
          label="Total Tenants"
          previous={y?.totalTenants}
        />
        <CW
          index={1}
          tone="emerald"
          icon={<Buildings weight="duotone" />}
          value={en}
          label="Active Leases"
          previous={y?.activeLeases}
        />
        <CW
          index={2}
          tone="amber"
          icon={<CalendarX weight="duotone" />}
          value={er}
          label="Expiring within 60 days"
          previous={y?.expiringSoon}
        />
        <CW
          index={3}
          tone="violet"
          icon={<DoorOpen weight="duotone" />}
          value={es}
          label="Vacant Units"
        />
      </div>
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="text-xs text-zinc-400 mr-1">Sort by:</span>
        {["name", "property", "rent"].map((e) => (
          <button
            key={e}
            onClick={() => {
              if (C === e) {
                T((e) => (e === "asc" ? "desc" : "asc"));
              } else {
                S(e);
                T("asc");
              }
            }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors border ${C === e ? "bg-brand-50 border-brand-300 text-brand-700 dark:bg-brand-950/40 dark:border-brand-800 dark:text-brand-300" : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
          >
            {e.charAt(0).toUpperCase() + e.slice(1)}
            {C === e && <ArrowsDownUp className="w-3 h-3" />}
          </button>
        ))}
        <button
          onClick={() => ec()}
          className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <DownloadSimple className="w-3 h-3" />
          {" Export CSV"}
        </button>
      </div>
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <button role="checkbox" aria-checked={ei.length > 0 && ei.every((e) => I.has(e.id))} aria-label="Select all tenants"
          type="button"
          onClick={function () {
            const e = ei.map((e) => e.id);
            D(e.every((e) => I.has(e)) ? new Set() : new Set(e));
          }}
          className="flex items-center justify-center text-zinc-400 hover:text-zinc-600 transition-colors"
          title="Select all"
        >
          {ei.length > 0 && ei.every((e) => I.has(e.id)) ? (
            <CheckSquare className="w-4 h-4 text-brand-600" />
          ) : (
            <Square className="w-4 h-4" />
          )}
        </button>
        <div className="relative flex-1 max-w-sm">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input
            placeholder="Search tenants..."
            value={z}
            onChange={(e) => Z(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={L} onValueChange={k}>
          <SelectTrigger aria-label="Filter tenants" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Tenants</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="NO_LEASE">No Active Lease</SelectItem>
          </SelectContent>
        </Select>
        <Link href="/tenants/new">
          <Button>
            <Plus className="w-4 h-4" />
            Add Tenant
          </Button>
        </Link>
      </div>
      {M ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-pulse">
          {[...Array(6)].map((e, t) => (
            <div key={t} className="h-24 bg-zinc-200 dark:bg-zinc-700 rounded-xl" />
          ))}
        </div>
      ) : ei.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-4" />
          <p className="text-lg font-medium text-zinc-500 dark:text-zinc-400">No tenants found</p>
          {!z && L === "ALL" && (
            <Link href="/tenants/new">
              <Button className="mt-4">
                <Plus className="w-4 h-4" />
                Add Tenant
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <AnimateIn stagger={true} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ei.map((e) => {
            let t;
            const n = e.leases.find((e) => e.status === "ACTIVE") ?? null;
            const r = `${e.firstName} ${e.lastName}`;
            const s =
              (t = (e.firstName[0] ?? "a").toLowerCase()) >= "a" && t <= "f"
                ? "bg-brand-100 text-brand-700"
                : t >= "g" && t <= "m"
                  ? "bg-green-100 text-green-700"
                  : t >= "n" && t <= "s"
                    ? "bg-orange-100 text-orange-700"
                    : "bg-purple-100 text-purple-700";
            const d = I.has(e.id);
            const u = (function (e) {
              if (!e || e.payments.length === 0) {
                return "bg-zinc-300";
              }
              const a = e.payments[0].status;
              return a === "PAID"
                ? "bg-emerald-500"
                : a === "PENDING"
                  ? "bg-amber-500"
                  : a === "OVERDUE"
                    ? "bg-red-500"
                    : "bg-amber-500";
            })(n);
            return (
              <div
                key={e.id}
                className={`relative bg-white dark:bg-zinc-900 border rounded-xl hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-600 transition-all flex flex-col ${d ? "border-brand-400 ring-1 ring-brand-200 dark:ring-brand-800" : "border-zinc-200 dark:border-zinc-700"}`}
              >
                <button role="checkbox" aria-checked={d} aria-label={`Select ${e.firstName} ${e.lastName}`}
                  type="button"
                  onClick={() => {
                    var a;
                    a = e.id;
                    return void D((e) => {
                      const t = new Set(e);
                      if (t.has(a)) {
                        t.delete(a);
                      } else {
                        t.add(a);
                      }
                      return t;
                    });
                  }}
                  className="absolute top-3 left-3 z-10 text-zinc-400 hover:text-brand-600 transition-colors"
                >
                  {d ? (
                    <CheckSquare className="w-4 h-4 text-brand-600" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
                <Link href={`/tenants/${e.id}`} className="flex flex-col flex-1">
                  <div className="flex items-center gap-3 p-3 pl-9">
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${u}`}
                      title={n?.payments[0]?.status ?? "No payment data"}
                    />
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${s}`}
                    >
                      {getInitials(r)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm leading-tight truncate">
                        {r}
                      </p>
                      {n && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          {"Unit "}
                          {n.unit.unitNumber}
                          {" · "}
                          {n.unit.property.name}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                        {e.email && (
                          <span className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
                            <Envelope className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate max-w-[140px]">{e.email}</span>
                          </span>
                        )}
                        {e.phone && (
                          <span className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
                            <Phone className="w-3 h-3 flex-shrink-0" /> {e.phone}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1 flex-shrink-0">
                      {n ? (
                        <>
                          <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                            {formatCurrency(Number(n.rentAmount))}/mo
                          </span>
                          <Badge variant="success" className="text-xs">
                            Active
                          </Badge>
                        </>
                      ) : (
                        <Badge variant="muted" className="text-xs">
                          No Lease
                        </Badge>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </AnimateIn>
      )}
      {I.size > 0 && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2">
          {Y && (
            <div
              className={`flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium shadow-md border ${Y.failed === 0 ? "bg-emerald-50 border-emerald-200 text-emerald-800" : Y.sent === 0 ? "bg-red-50 border-red-200 text-red-800" : "bg-amber-50 border-amber-200 text-amber-800"}`}
            >
              <PaperPlaneTilt className="w-4 h-4 flex-shrink-0" />
              <span>
                {Y.sent > 0 && `${Y.sent} reminder${Y.sent !== 1 ? "s" : ""} sent`}
                {Y.sent > 0 && Y.failed > 0 && " · "}
                {Y.failed > 0 && `${Y.failed} failed`}
              </span>
              <button aria-label="Dismiss"
                type="button"
                onClick={() => ee(null)}
                className="ml-1 opacity-60 hover:opacity-100 transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="flex items-center gap-3 px-5 py-3 bg-white dark:bg-zinc-900 border border-border rounded-xl shadow-xl">
            <Badge variant="secondary" className="text-sm font-medium">
              {I.size}
              {" selected"}
            </Badge>
            <select
              value={G}
              onChange={(e) => {
                J(e.target.value);
                ee(null);
              }}
              className="h-8 px-2 text-xs border border-zinc-200 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-brand-400"
              disabled={K}
            >
              <option value="email">Email</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="both">Both</option>
            </select>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 h-8 text-xs"
              onClick={em}
              disabled={K}
            >
              <PaperPlaneTilt className="w-3.5 h-3.5" />
              {K ? "Sending…" : "Send reminder"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 h-8 text-xs"
              onClick={function () {
                _X(null);
                $("");
                O("");
                R(true);
              }}
            >
              <Envelope className="w-3.5 h-3.5" />
              Custom email
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 h-8 text-xs"
              onClick={() => ec(I)}
            >
              <DownloadSimple className="w-3.5 h-3.5" />
              Export selected
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-zinc-500"
              onClick={() => {
                D(new Set());
                ee(null);
              }}
              title="Clear selection"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
      <Dialog
        open={P}
        onOpenChange={(e) => {
          if (!e) {
            eo();
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Envelope className="w-5 h-5 text-zinc-400" />
              {"Send Email to "}
              {I.size}
              {" Tenant"}
              {I.size !== 1 ? "s" : ""}
            </DialogTitle>
          </DialogHeader>
          {W ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                <PaperPlaneTilt className="w-6 h-6 text-emerald-600" />
              </div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">Emails sent</p>
              <div className="flex justify-center gap-6 text-sm">
                <span className="text-emerald-600 font-medium">
                  {W.sent}
                  {" delivered"}
                </span>
                {W.failed > 0 && (
                  <span className="text-red-500">
                    {W.failed}
                    {" failed"}
                  </span>
                )}
              </div>
              <Button className="mt-2" onClick={eo}>
                Done
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div>
                  <label htmlFor="tenants-list-subject" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Subject
                  </label>
                  <Input id="tenants-list-subject"
                    placeholder="Email subject..."
                    value={B}
                    onChange={(e) => $(e.target.value)}
                    maxLength={200}
                  />
                </div>
                <div>
                  <label htmlFor="tenants-list-message" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Message
                  </label>
                  <textarea id="tenants-list-message"
                    className="w-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
                    rows={8}
                    placeholder="Write your message here..."
                    value={U}
                    onChange={(e) => O(e.target.value)}
                    maxLength={1e4}
                  />
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 text-right">
                    {U.length}/10,000
                  </p>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Each email will be addressed personally to the tenant. Only tenants with an email
                  address will receive it.
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={eo} disabled={q}>
                  Cancel
                </Button>
                <Button onClick={ed} disabled={q || !B.trim() || !U.trim()} className="gap-2">
                  <PaperPlaneTilt className="w-4 h-4" />
                  {q ? "Sending..." : `Send to ${I.size}`}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
