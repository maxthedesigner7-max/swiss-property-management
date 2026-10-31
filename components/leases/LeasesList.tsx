"use client";
// Reconstructed from the production build (module 661563).
import {
  ArrowsClockwise,
  ArrowsDownUp,
  Buildings,
  Calendar,
  CheckSquare,
  CircleNotch,
  DownloadSimple,
  FileText,
  MagnifyingGlass,
  Plus,
  Square,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatTile } from "@/components/ui/stat-tile";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
function j(e) {
  return `${e.tenant.firstName} ${e.tenant.lastName}`;
}
function H({ label, value }) {
  return (
    <div>
      <p className="text-xs text-zinc-400 uppercase tracking-wide mb-0.5">{label}</p>
      <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{value}</div>
    </div>
  );
}
export function LeasesList() {
  const [e, N] = useState([]);
  const [y, M] = useState([]);
  const [Z, k] = useState("ALL");
  const [L, z] = useState("ALL");
  const [C, D] = useState([]);
  const [S, R] = useState(true);
  const [F, I] = useState(null);
  const [T, P] = useState("");
  const [O, $] = useState("endDate");
  const [U, B] = useState(new Set());
  const [q, _X] = useState(null);
  const [_, G] = useState(12);
  const [K, W] = useState(true);
  const [J, Q] = useState(5);
  const [Y, ee] = useState(false);
  const [ea, et] = useState(null);
  async function el() {
    const e = Z !== "ALL" ? `?status=${Z}` : "";
    try {
      const a = await fetch(`/api/leases${e}`).then((e) => e.json());
      N(Array.isArray(a) ? a : (a?.data ?? []));
    } catch {}
    try {
      const e = await fetch("/api/leases").then((e) => e.json());
      M(Array.isArray(e) ? e : (e?.data ?? []));
    } catch {}
  }
  useEffect(() => {
    !(async function () {
      try {
        const e = await fetch("/api/leases");
        const a = await e.json();
        M(Array.isArray(a) ? a : (a?.data ?? []));
      } catch {}
      try {
        const e = await fetch("/api/properties");
        const a = await e.json();
        D(Array.isArray(a) ? a : (a?.data ?? []));
      } catch {}
    })();
  }, []);
  useEffect(() => {
    !(async function () {
      R(true);
      const e = Z !== "ALL" ? `?status=${Z}` : "";
      try {
        const a = await fetch(`/api/leases${e}`);
        const t = await a.json();
        N(Array.isArray(t) ? t : (t?.data ?? []));
      } catch {
        N([]);
      } finally {
        R(false);
      }
    })();
  }, [Z]);
  const en = new Date();
  const er = new Date(en.getTime() + 5184e6);
  const es = y.length;
  const ei = y.filter((e) => e.status === "ACTIVE").length;
  const ec = y.filter((e) => e.status === "EXPIRED" || e.status === "TERMINATED").length;
  const ed = y.filter((e) => e.status === "ACTIVE").reduce((e, a) => e + Number(a.rentAmount), 0);
  const eo = [
    ...e.filter((e) => {
      if (L !== "ALL" && e.unit.property.id !== L) {
        return false;
      }
      if (T.trim()) {
        const a = T.trim().toLowerCase();
        if (!`${j(e)} ${e.unit.property.name} ${e.unit.unitNumber}`.toLowerCase().includes(a)) {
          return false;
        }
      }
      return true;
    }),
  ].sort((e, a) =>
    O === "endDate"
      ? (e.endDate ? new Date(e.endDate).getTime() : 1 / 0) -
        (a.endDate ? new Date(a.endDate).getTime() : 1 / 0)
      : O === "startDate"
        ? new Date(e.startDate).getTime() - new Date(a.startDate).getTime()
        : O === "rent"
          ? Number(a.rentAmount) - Number(e.rentAmount)
          : j(e).localeCompare(j(a)),
  );
  function em() {
    _X(null);
    et(null);
  }
  async function eu() {
    if (!q) {
      return;
    }
    const e = q.mode === "single" && q.id ? [q.id] : Array.from(U);
    if (e.length !== 0) {
      ee(true);
      et(null);
      try {
        const a = await fetch("/api/leases/bulk-renew", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            leaseIds: e,
            extensionMonths: _,
            keepRent: K,
            rentAdjustmentPct: K ? 0 : J,
          }),
        });
        if (!a.ok) {
          const e = await a.json().catch(() => null);
          et(typeof e?.error == "string" ? e.error : "Couldn't renew. Please try again.");
          return;
        }
        B(new Set());
        _X(null);
        await el();
      } catch {
        et("Couldn't reach the server. Check your connection and try again.");
      } finally {
        ee(false);
      }
    }
  }
  async function eh(e, a) {
    I(e);
    try {
      if (
        (
          await fetch(`/api/leases/${e}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: a }),
          })
        ).ok
      ) {
        await el();
      }
    } finally {
      I(null);
    }
  }
  const ep = eo.length > 0 && eo.every((e) => U.has(e.id));
  return (
    <div className="flex-1 p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatTile index={0} tone="blue" icon={<FileText weight="duotone" />} label="Total Leases" value={es} />
        <StatTile index={1} tone="emerald" icon={<CheckSquare weight="duotone" />} label="Active" value={ei} />
        <StatTile index={2} tone="zinc" icon={<Calendar weight="duotone" />} label="Expired / Terminated" value={ec} />
        <StatTile index={3} tone="violet" icon={<Buildings weight="duotone" />} label="Monthly Rent" value={ed} format={formatCurrency} />
      </div>
      {U.size > 0 && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl flex-wrap">
          <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
            {U.size}
            {" selected"}
          </span>
          <div className="flex items-center gap-2 flex-1 flex-wrap">
            <Button
              size="sm"
              className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white h-8 text-xs"
              onClick={function () {
                if (U.size !== 0) {
                  G(12);
                  W(true);
                  Q(5);
                  et(null);
                  _X({ mode: "bulk" });
                }
              }}
            >
              <ArrowsClockwise className="w-3.5 h-3.5" />
              Renew Selected
            </Button>
          </div>
          <Button aria-label="Clear selection"
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-zinc-500"
            onClick={() => B(new Set())}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 flex-1 min-w-[220px] max-w-sm">
          <MagnifyingGlass className="w-4 h-4 text-zinc-400 flex-shrink-0" weight="duotone" />
          <input
            type="text"
            placeholder="Search tenant, unit, or property…"
            value={T}
            onChange={(e) => P(e.target.value)}
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-zinc-400 text-zinc-900 dark:text-zinc-100"
          />
        </div>
        <span className="text-xs text-zinc-400 mr-1">Sort by:</span>
        {[
          { key: "endDate", label: "End Date" },
          { key: "startDate", label: "Start Date" },
          { key: "rent", label: "Rent" },
          { key: "tenant", label: "Tenant" },
        ].map((e) => (
          <button
            key={e.key}
            onClick={() => $(e.key)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors border ${O === e.key ? "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300" : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
          >
            {e.label}
            {O === e.key && <ArrowsDownUp className="w-3 h-3" />}
          </button>
        ))}
        <button
          onClick={function () {
            const e = [
              ["Tenant", "Property", "Unit", "Status", "Start Date", "End Date", "Rent", "Deposit"],
            ];
            for (let a of eo) {
              e.push([
                j(a),
                a.unit.property.name,
                a.unit.unitNumber,
                a.status,
                formatDate(a.startDate),
                a.endDate ? formatDate(a.endDate) : "Open-ended",
                String(Number(a.rentAmount)),
                a.depositAmount ? String(Number(a.depositAmount)) : "",
              ]);
            }
            const a = e.map((e) => e.map((e) => `"${e.replace(/"/g, '""')}"`).join(",")).join("\n");
            const t = document.createElement("a");
            t.href = URL.createObjectURL(new Blob([a], { type: "text/csv" }));
            t.download = "leases.csv";
            t.click();
            URL.revokeObjectURL(t.href);
          }}
          className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <DownloadSimple className="w-3 h-3" weight="duotone" />
          {" Export CSV"}
        </button>
      </div>
      <div className="flex items-center gap-3 mb-6 flex-wrap justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <button role="checkbox" aria-checked={ep} aria-label="Select all leases on this page"
            type="button"
            onClick={function () {
              const e = eo.map((e) => e.id);
              B(e.length > 0 && e.every((e) => U.has(e)) ? new Set() : new Set(e));
            }}
            className="flex items-center justify-center text-zinc-400 hover:text-zinc-600 transition-colors"
            title="Select all on this page"
          >
            {ep ? (
              <CheckSquare className="w-4 h-4 text-blue-600" weight="duotone" />
            ) : (
              <Square className="w-4 h-4" />
            )}
          </button>
          <Select value={Z} onValueChange={k}>
            <SelectTrigger aria-label="Filter by status" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Leases</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="EXPIRED">Expired</SelectItem>
              <SelectItem value="TERMINATED">Terminated</SelectItem>
            </SelectContent>
          </Select>
          <Select value={L} onValueChange={z}>
            <SelectTrigger aria-label="Filter by property" className="w-52">
              <SelectValue placeholder="All Properties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Properties</SelectItem>
              {C.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Link href="/leases/new">
          <Button>
            <Plus className="w-4 h-4" />
            New Lease
          </Button>
        </Link>
      </div>
      {S ? (
        <div className="space-y-4 animate-pulse">
          {[undefined, undefined, undefined, undefined].map((e, t) => (
            <div key={t} className="h-40 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          ))}
        </div>
      ) : eo.length === 0 ? (
        <div className="text-center py-16">
          <FileText
            className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4"
            weight="duotone"
          />
          <p className="text-zinc-500 dark:text-zinc-400">No leases found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {eo.map((e) => {
            var t;
            const n =
              e.status === "ACTIVE" &&
              e.endDate &&
              new Date(e.endDate) >= en &&
              new Date(e.endDate) <= er;
            const r = (function (e, a) {
              if (!a) {
                return 100;
              }
              const t = new Date(e).getTime();
              const l = new Date(a).getTime();
              const n = Date.now();
              return n <= t ? 0 : n >= l ? 100 : Math.round(((n - t) / (l - t)) * 100);
            })(e.startDate, e.endDate);
            const c =
              (t = e.status) === "ACTIVE"
                ? "border-l-emerald-500"
                : t === "TERMINATED"
                  ? "border-l-red-500"
                  : "border-l-zinc-400";
            const d = U.has(e.id);
            return (
              <div
                key={e.id}
                className={`bg-white dark:bg-zinc-900 border border-l-4 ${c} border-zinc-200 dark:border-zinc-700 rounded-xl hover:shadow-md transition-shadow flex ${d ? "ring-1 ring-blue-300 dark:ring-blue-800" : ""}`}
              >
                <div className="flex items-start pt-4 pl-4">
                  <button role="checkbox" aria-checked={d} aria-label={`Select lease of ${e.tenant.firstName} ${e.tenant.lastName}`}
                    type="button"
                    onClick={() => {
                      var a;
                      a = e.id;
                      return void B((e) => {
                        const t = new Set(e);
                        if (t.has(a)) {
                          t.delete(a);
                        } else {
                          t.add(a);
                        }
                        return t;
                      });
                    }}
                    className="flex items-center justify-center text-zinc-400 hover:text-blue-600 transition-colors flex-shrink-0"
                  >
                    {d ? (
                      <CheckSquare className="w-4 h-4 text-blue-600" weight="duotone" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between px-5 pt-4 pb-2">
                    <p className="font-bold text-zinc-900 dark:text-zinc-100 text-base">{j(e)}</p>
                    <StatusBadge status={e.status} />
                  </div>
                  <div className="flex items-center gap-1.5 px-5 pb-3 text-sm text-zinc-500 dark:text-zinc-400">
                    <Buildings className="w-3.5 h-3.5" weight="duotone" />
                    <span>
                      {e.unit.property.name}
                      {" · Unit "}
                      {e.unit.unitNumber}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-5 pb-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                    <H
                      label="Start Date"
                      value={
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-zinc-400" />
                          {formatDate(e.startDate)}
                        </span>
                      }
                    />
                    <H
                      label="End Date"
                      value={
                        e.endDate ? (
                          <span className="flex items-center gap-2">
                            <Calendar className="w-3 h-3 text-zinc-400" />
                            {formatDate(e.endDate)}
                            {n && (
                              <Badge variant="warning" className="text-xs">
                                Expiring soon
                              </Badge>
                            )}
                          </span>
                        ) : (
                          <span className="text-zinc-400">Open-ended</span>
                        )
                      }
                    />
                    <H label="Rent/mo" value={formatCurrency(Number(e.rentAmount))} />
                    <H
                      label="Deposit"
                      value={e.depositAmount ? formatCurrency(Number(e.depositAmount)) : "—"}
                    />
                  </div>
                  <div className="px-5 pb-3">
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-1.5">
                      <div
                        className="bg-blue-500 h-1.5 rounded-full transition-all"
                        style={{ width: `${r}%` }}
                      />
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">{r}% of lease term elapsed</p>
                  </div>
                  <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 rounded-b-xl">
                    <Link
                      href={`/leases/${e.id}`}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                    >
                      View Lease →
                    </Link>
                    <div className="flex items-center gap-2">
                      {n && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs gap-1.5 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                          onClick={() => {
                            var a;
                            a = e.id;
                            return void (G(12),
                            W(true),
                            Q(5),
                            et(null),
                            _X({ mode: "single", id: a }));
                          }}
                        >
                          <ArrowsClockwise className="w-3.5 h-3.5" weight="duotone" />
                          Renew
                        </Button>
                      )}
                      <Select
                        value={e.status}
                        onValueChange={(a) => eh(e.id, a)}
                        disabled={F === e.id}
                      >
                        <SelectTrigger aria-label="Change lease status" className="w-36 h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="EXPIRED">Expired</SelectItem>
                          <SelectItem value="TERMINATED">Terminated</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Dialog
        open={!!q}
        onOpenChange={(e) => {
          if (!e) {
            em();
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {q?.mode === "bulk"
                ? `Renew ${U.size} Lease${U.size !== 1 ? "s" : ""}`
                : "Renew Lease"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="leases-list-extend-by">Extend by (months)</Label>
              <Input id="leases-list-extend-by"
                type="number"
                min={1}
                max={24}
                value={_}
                onChange={(e) => G(Math.max(1, Math.min(24, Number(e.target.value) || 1)))}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="keepRent" className="cursor-pointer">
                Keep same rent
              </Label>
              <input
                id="keepRent"
                type="checkbox"
                className="h-4 w-4 rounded"
                checked={K}
                onChange={(e) => W(e.target.checked)}
              />
            </div>
            {!K && (
              <div className="space-y-1.5">
                <Label htmlFor="leases-list-rent-adjustment">Rent adjustment (%)</Label>
                <Input id="leases-list-rent-adjustment"
                  type="number"
                  min={-50}
                  max={100}
                  value={J}
                  onChange={(e) => Q(Math.max(-50, Math.min(100, Number(e.target.value) || 0)))}
                />
              </div>
            )}
            {q?.mode === "bulk" && (
              <p className="text-xs text-muted-foreground">Applied to all selected leases.</p>
            )}
            {ea && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2 dark:bg-red-950/40 dark:border-red-900 dark:text-red-400">
                {ea}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={em} disabled={Y}>
              Cancel
            </Button>
            <Button onClick={eu} disabled={Y} className="bg-blue-600 hover:bg-blue-700 text-white">
              {Y ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Renewing..."}
                </>
              ) : (
                "Confirm Renew"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
