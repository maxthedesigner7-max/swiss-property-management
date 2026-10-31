"use client";
// Reconstructed from the production build (module 285680).
import {
  ArrowLeft,
  Buildings,
  FileText,
  House,
  Lightning,
  PencilSimple,
  Plus,
  Receipt,
  Trash,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { formatCurrency, formatDate, unitTypeLabel } from "@/lib/utils";
const H = ["DEWA", "FEWA", "SEWA", "COOLING", "WATER", "GAS", "INTERNET", "OTHER"];
function L(e) {
  return (
    {
      DEWA: "DEWA",
      FEWA: "FEWA",
      SEWA: "SEWA",
      COOLING: "Cooling",
      WATER: "Water",
      GAS: "Gas",
      INTERNET: "Internet",
      OTHER: "Other",
    }[e] ?? e
  );
}
export function UnitDetail({ id }) {
  var d;
  const o = useRouter();
  const [M, w] = useState(null);
  const [Z, V] = useState(true);
  const [D, k] = useState(false);
  const [S, F] = useState([]);
  const [T, I] = useState(null);
  const [R, P] = useState(false);
  const [z, O] = useState(null);
  const [B, U] = useState("");
  const [$, W] = useState("");
  const [G, _] = useState("");
  const [J, q] = useState("");
  const [K, X] = useState(false);
  const [Q, Y] = useState(null);
  const [ee, ea] = useState("");
  const [et, el] = useState("");
  const [en, er] = useState("");
  const [es, ei] = useState("");
  const [ec, ed] = useState(false);
  const [eo, em] = useState(false);
  const [eu, eh] = useState("");
  const [ep, ex] = useState("");
  const [eg, ef] = useState(false);
  const [ev, eb] = useState({ open: false, message: "", onConfirm: () => {} });
  function ej(e, a) {
    eb({ open: true, message: e, onConfirm: a });
  }
  useEffect(() => {
    !(async function () {
      try {
        const a = await fetch(`/api/units/${id}`);
        const t = await a.json();
        w(t);
        eh(t.listingPrice ? String(Number(t.listingPrice)) : "");
        ex(t.listingNotes ?? "");
      } finally {
        V(false);
      }
      try {
        const a = await fetch(`/api/utilities?unitId=${id}`);
        const t = await a.json();
        F(Array.isArray(t) ? t : []);
      } catch {}
    })();
  }, [id]);
  const eN = async (a) => {
    k(true);
    await fetch(`/api/units/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: a }),
    });
    w((e) => (e ? { ...e, status: a } : e));
    k(false);
  };
  const eE = () => {
    U("");
    W("");
    _("");
    q("");
  };
  const ey = async () => {
    if (!B) {
      return;
    }
    X(true);
    const a = { type: B, accountNumber: $ || null, providerName: G || null, notes: J || null };
    const t = z
      ? await fetch(`/api/utilities/${z}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(a),
        })
      : await fetch("/api/utilities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ unitId: id, ...a }),
        });
    if (t.ok) {
      const e = await t.json();
      F((a) => (z ? a.map((a) => (a.id === z ? { ...e, bills: a.bills } : a)) : [e, ...a]));
      P(false);
      O(null);
      eE();
    }
    X(false);
  };
  const eA = async () => {
    if (!Q || !ee || !et || !en) {
      return;
    }
    ed(true);
    const e = await fetch(`/api/utilities/${Q.id}/bills`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        billDate: ee,
        amount: parseFloat(et),
        dueDate: en,
        notes: es || undefined,
      }),
    });
    if (e.ok) {
      const a = await e.json();
      F((e) => e.map((e) => (e.id === Q.id ? { ...e, bills: [a, ...e.bills] } : e)));
      Y(null);
      ea("");
      el("");
      er("");
      ei("");
    }
    ed(false);
  };
  const eC = async (e, a) => {
    const t = await fetch(`/api/utilities/${e.id}/bills/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID" }),
    });
    if (t.ok) {
      const a = await t.json();
      F((t) =>
        t.map((t) =>
          t.id === e.id ? { ...t, bills: t.bills.map((e) => (e.id === a.id ? a : e)) } : t,
        ),
      );
    }
  };
  const eH = async () => {
    ef(true);
    const a = await fetch(`/api/units/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingPrice: eu ? parseFloat(eu) : null, listingNotes: ep || null }),
    });
    if (a.ok) {
      const e = await a.json();
      w((a) => (a ? { ...a, listingPrice: e.listingPrice, listingNotes: e.listingNotes } : a));
      em(false);
    }
    ef(false);
  };
  return Z ? (
    <div className="p-6 animate-pulse">
      <div className="h-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
    </div>
  ) : M ? (
    <div className="flex-1 p-6 space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button aria-label="Back to property" variant="outline" size="sm" onClick={() => o.back()}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <Link
          href={`/properties/${M.property.id}`}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          <Buildings className="w-4 h-4" />
          {M.property.name}
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">
          {"Unit "}
          {M.unitNumber}
        </span>
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-xl font-bold">
                  {"Unit "}
                  {M.unitNumber}
                </h2>
                <StatusBadge status={M.status} />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {M.property.name}
                {" · "}
                {M.property.city}
                {M.floor !== null && ` \xb7 Floor ${M.floor}`}
              </p>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <p className="font-medium">{unitTypeLabel(M.type)}</p>
                </div>
                {M.sizeSqm && (
                  <div>
                    <p className="text-xs text-muted-foreground">Size</p>
                    <p className="font-medium">
                      {M.sizeSqm}
                      {" m²"}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground">Monthly Rent</p>
                  <p className="font-medium">{formatCurrency(Number(M.rentAmount))}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Select value={M.status} onValueChange={eN} disabled={D}>
                <SelectTrigger aria-label="Unit status" className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VACANT">Vacant</SelectItem>
                  <SelectItem value="OCCUPIED">Occupied</SelectItem>
                  <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  ej("Delete this unit?", async () => {
                    await fetch(`/api/units/${id}`, { method: "DELETE" });
                    o.back();
                  });
                }}
                className="text-red-600 dark:text-red-400"
              >
                <Trash className="w-4 h-4" />
                {" Delete Unit"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            {" Lease History"}
          </CardTitle>
          <Link href={`/leases/new?unitId=${id}`}>
            <Button size="sm" variant="outline">
              + New Lease
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {M.leases.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No leases recorded</p>
          ) : (
            <div className="space-y-3">
              {M.leases.map((e) => (
                <Link key={e.id} href={`/leases/${e.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                    <div>
                      <p className="font-medium text-sm">
                        {e.tenant.firstName} {e.tenant.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(e.startDate)}
                        {" → "}
                        {e.endDate ? formatDate(e.endDate) : "Open"}
                      </p>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <span className="text-sm font-medium">
                        {formatCurrency(Number(e.rentAmount))}/mo
                      </span>
                      <StatusBadge status={e.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      {M.status === "VACANT" && (
        <Card className="border-amber-200 dark:border-amber-800/40 bg-amber-50 dark:bg-amber-950/20">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2 text-amber-800 dark:text-amber-400">
              <House className="w-4 h-4" />
              {" Vacancy"}
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => em(true)}>
              Update Listing
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                  Vacant Since
                </p>
                <p className="text-sm font-semibold mt-1">
                  {M.vacantSince ? formatDate(M.vacantSince) : "—"}
                  {M.vacantSince && (
                    <span className="ml-2 text-amber-700 dark:text-amber-400 font-normal">
                      (
                      {(d = M.vacantSince)
                        ? Math.floor((Date.now() - new Date(d).getTime()) / 864e5)
                        : 0}
                      {" days)"}
                    </span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                  Listing Price
                </p>
                <p className="text-sm font-semibold mt-1">
                  {M.listingPrice ? formatCurrency(Number(M.listingPrice)) : "Not set"}
                </p>
              </div>
              {M.listingNotes && (
                <div className="col-span-2">
                  <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                    Listing Notes
                  </p>
                  <p className="text-sm mt-1">{M.listingNotes}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Lightning className="w-4 h-4" />
            {" Utilities"}
          </CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              O(null);
              eE();
              P(true);
            }}
          >
            <Plus className="w-3 h-3 mr-1" />
            {" Add Utility Account"}
          </Button>
        </CardHeader>
        <CardContent>
          {S.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No utility accounts</p>
          ) : (
            <div className="space-y-2">
              {S.map((e) => (
                <div key={e.id} className="border dark:border-zinc-800 rounded-lg overflow-hidden">
                  <div
                    className="flex items-center justify-between p-3 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    onClick={() => I(T === e.id ? null : e.id)}
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="info">{L(e.type)}</Badge>
                      {e.accountNumber && (
                        <span className="text-sm text-muted-foreground">#{e.accountNumber}</span>
                      )}
                      {e.providerName && (
                        <span className="text-sm text-muted-foreground">{e.providerName}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {e.bills.length}
                        {" bill"}
                        {e.bills.length !== 1 ? "s" : ""}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(a) => {
                          a.stopPropagation();
                          Y(e);
                        }}
                      >
                        <Receipt className="w-3 h-3 mr-1" />
                        {" Add Bill"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label="Edit account"
                        onClick={(a) => {
                          a.stopPropagation();
                          O(e.id);
                          U(e.type);
                          W(e.accountNumber ?? "");
                          _(e.providerName ?? "");
                          q(e.notes ?? "");
                          P(true);
                        }}
                      >
                        <PencilSimple className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label="Delete account"
                        className="text-red-600 hover:text-red-600"
                        onClick={(a) => {
                          let t;
                          a.stopPropagation();
                          ej(
                            (t = e.bills.length) > 0
                              ? `Delete this ${L(e.type)} account? Its ${t} bill${t !== 1 ? "s" : ""} will be deleted too.`
                              : `Delete this ${L(e.type)} account?`,
                            async () => {
                              if (
                                (await fetch(`/api/utilities/${e.id}`, { method: "DELETE" })).ok
                              ) {
                                F((a) => a.filter((a) => a.id !== e.id));
                                I((a) => (a === e.id ? null : a));
                              }
                            },
                          );
                        }}
                      >
                        <Trash className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  {T === e.id && (
                    <div className="border-t dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 p-3">
                      {e.bills.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-2">
                          No bills yet
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {e.bills.map((t) => (
                            <div
                              key={t.id}
                              className="flex items-center justify-between p-2 bg-white dark:bg-zinc-900 rounded border dark:border-zinc-800 text-sm"
                            >
                              <div>
                                <span className="font-medium">
                                  {formatCurrency(Number(t.amount))}
                                </span>
                                <span className="text-muted-foreground ml-2">
                                  {"· Due "}
                                  {formatDate(t.dueDate)}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {t.status === "PAID" && <Badge variant="success">Paid</Badge>}
                                {t.status === "OVERDUE" && (
                                  <Badge variant="destructive">Overdue</Badge>
                                )}
                                {t.status === "PENDING" && <Badge variant="warning">Pending</Badge>}
                                {t.status !== "PAID" && (
                                  <Button size="sm" variant="outline" onClick={() => eC(e, t)}>
                                    Mark Paid
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog
        open={R}
        onOpenChange={(e) => {
          P(e);
          if (!e) {
            O(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{z ? "Edit Utility Account" : "Add Utility Account"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Utility Type</Label>
              <Select value={B} onValueChange={U}>
                <SelectTrigger aria-label="Utility Type">
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent>
                  {H.map((e) => (
                    <SelectItem key={e} value={e}>
                      {L(e)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="unit-detail-account-number">Account Number</Label>
              <Input id="unit-detail-account-number" value={$} onChange={(e) => W(e.target.value)} placeholder="Optional" />
            </div>
            <div>
              <Label htmlFor="unit-detail-provider-name">Provider Name</Label>
              <Input id="unit-detail-provider-name" value={G} onChange={(e) => _(e.target.value)} placeholder="Optional" />
            </div>
            <div>
              <Label htmlFor="unit-detail-notes">Notes</Label>
              <Input id="unit-detail-notes" value={J} onChange={(e) => q(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                P(false);
                O(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={ey} disabled={K || !B}>
              {K ? "Saving..." : z ? "Save Changes" : "Add Account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!Q}
        onOpenChange={(e) => {
          if (!e) {
            Y(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {"Add Bill — "}
              {Q ? L(Q.type) : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="unit-detail-bill-date">Bill Date</Label>
              <Input id="unit-detail-bill-date" type="date" value={ee} onChange={(e) => ea(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="unit-detail-amount">Amount (AED)</Label>
              <Input id="unit-detail-amount"
                type="number"
                min="0"
                step="0.01"
                value={et}
                onChange={(e) => el(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <Label htmlFor="unit-detail-due-date">Due Date</Label>
              <Input id="unit-detail-due-date" type="date" value={en} onChange={(e) => er(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="unit-detail-notes-2">Notes</Label>
              <Input id="unit-detail-notes-2" value={es} onChange={(e) => ei(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => Y(null)}>
              Cancel
            </Button>
            <Button onClick={eA} disabled={ec || !ee || !et || !en}>
              {ec ? "Saving..." : "Add Bill"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={ev.open}
        description={ev.message}
        onConfirm={() => {
          eb((e) => ({ ...e, open: false }));
          ev.onConfirm();
        }}
        onCancel={() => eb((e) => ({ ...e, open: false }))}
      />
      <Dialog open={eo} onOpenChange={em}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Vacancy Listing</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="unit-detail-listing-price">Listing Price (AED)</Label>
              <Input id="unit-detail-listing-price"
                type="number"
                min="0"
                step="0.01"
                value={eu}
                onChange={(e) => eh(e.target.value)}
                placeholder="e.g. 75000"
              />
            </div>
            <div>
              <Label htmlFor="unit-detail-listing-notes">Listing Notes</Label>
              <Input id="unit-detail-listing-notes"
                value={ep}
                onChange={(e) => ex(e.target.value)}
                placeholder="e.g. Newly renovated, sea view..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => em(false)}>
              Cancel
            </Button>
            <Button onClick={eH} disabled={eg}>
              {eg ? "Saving..." : "Save Listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  ) : (
    <div className="p-6 text-red-500 dark:text-red-400">Unit not found.</div>
  );
}
