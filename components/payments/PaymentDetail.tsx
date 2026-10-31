"use client";
// Reconstructed from the production build (module 682014).
import {
  Check,
  CircleNotch,
  DownloadSimple,
  Eye,
  Plus,
  Receipt,
  ShieldSlash,
  Trash,
  Warning,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
import { PaymentVatCard } from "@/components/payments/PaymentVatCard";
import { balanceOf, receivedOf } from "@/lib/payments";
import { formatCurrency, formatDate } from "@/lib/utils";
import { localDateInput } from "@/lib/dates";
export function PaymentDetail({ id }) {
  const E = useRouter();
  const [C, A] = useState(null);
  const [w, H] = useState(true);
  const [Z, V] = useState(false);
  const [M, D] = useState("");
  const [L, S] = useState(localDateInput());
  const [k, F] = useState(false);
  const [R, I] = useState(null);
  const [T, P] = useState([]);
  const [z, B] = useState(false);
  const [O, $] = useState(false);
  const [U, _] = useState("5");
  const [W, G] = useState(false);
  const [K, J] = useState(null);
  const [q, X] = useState(null);
  const [Q, Y] = useState("");
  const [ee, ea] = useState("");
  const [et, el] = useState(false);
  const [en, er] = useState({ open: false, message: "", onConfirm: () => {}, confirmLabel: "Delete" });
  const [es, ei] = useState(false);
  const [ec, ed] = useState("");
  const [eo, em] = useState(false);
  const [eu, eh] = useState(null);
  const [statusError, setStatusError] = useState(null);
  const [partialOpen, setPartialOpen] = useState(false);
  const [partialAmount, setPartialAmount] = useState("");
  const [hasTaxInvoice, setHasTaxInvoice] = useState(false);
  const [partialDate, setPartialDate] = useState("");
  const [partialMethod, setPartialMethod] = useState("");
  const [partialError, setPartialError] = useState(null);
  const [partialSaving, setPartialSaving] = useState(false);
  function ep(e, a, confirmLabel = "Delete") {
    er({ open: true, message: e, onConfirm: a, confirmLabel: confirmLabel });
  }
  const ex = () => {
    B(true);
    fetch(`/api/late-fees?paymentId=${id}`)
      .then((e) => e.json())
      .then((e) => {
        P(Array.isArray(e) ? e : []);
        B(false);
      })
      .catch(() => B(false));
  };
  useEffect(() => {
    !(async function () {
      try {
        const a = await fetch(`/api/payments/${id}`);
        const t = a.ok ? await a.json() : null;
        A(t && !t.error ? t : null);
      } finally {
        H(false);
      }
      B(true);
      try {
        const a = await fetch(`/api/late-fees?paymentId=${id}`);
        const t = await a.json();
        P(Array.isArray(t) ? t : []);
      } catch {
      } finally {
        B(false);
      }
    })();
  }, [id]);
  const eg = () => {
    D(C?.method ?? "");
    S(C?.paidDate ? C.paidDate.split("T")[0] : localDateInput());
    I(null);
    V(true);
  };
  const ef = async () => {
    if (!M) {
      return void I("Please select a payment method.");
    }
    F(true);
    I(null);
    try {
      const a = await fetch(`/api/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID", method: M, paidDate: L }),
      });
      if (!a.ok) {
        const e = await a.json().catch(() => null);
        throw Error(typeof e?.error == "string" ? e.error : "Failed to mark as paid");
      }
      A(await a.json());
      V(false);
    } catch (e) {
      I(e instanceof Error ? e.message : "Failed to mark as paid");
    } finally {
      F(false);
    }
  };
  const changeStatus = async (a) => {
    setStatusError(null);
    try {
      const t = await fetch(`/api/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: a }),
      });
      const l = await t.json().catch(() => null);
      if (!t.ok) {
        setStatusError(typeof l?.error == "string" ? l.error : "Couldn't change the status.");
        return;
      }
      A(l);
    } catch {
      setStatusError("Couldn't reach the server. Check your connection and try again.");
    }
  };
  const openPartial = () => {
    setPartialAmount(C?.status === "PARTIAL" ? String(Number(C.amountPaid)) : "");
    setPartialDate(localDateInput());
    setPartialMethod(C?.method ?? "");
    setPartialError(null);
    setPartialOpen(true);
  };
  const savePartial = async () => {
    const a = parseFloat(partialAmount);
    if (isNaN(a) || a <= 0) {
      return void setPartialError("Enter how much was received.");
    }
    if (!partialMethod) {
      return void setPartialError("Please select a payment method.");
    }
    setPartialSaving(true);
    setPartialError(null);
    try {
      const t = await fetch(`/api/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PARTIAL", amountPaid: a, paidDate: partialDate, method: partialMethod }),
      });
      const l = await t.json().catch(() => null);
      if (!t.ok) {
        throw Error(typeof l?.error == "string" ? l.error : "Failed to record the part payment");
      }
      A(l);
      setPartialOpen(false);
    } catch (e) {
      setPartialError(e instanceof Error ? e.message : "Failed to record the part payment");
    } finally {
      setPartialSaving(false);
    }
  };
  const ev = async (a) => {
    if (a === "PAID") {
      eg();
    } else if (a === "PARTIAL") {
      openPartial();
    } else {
      const t = C ? receivedOf(C) : 0;
      if (t > 0) {
        ep(
          `This removes the ${formatCurrency(t)} recorded as received${C.paidDate ? ` on ${formatDate(C.paidDate)}` : ""}, so it will count as owed again.`,
          () => changeStatus(a),
          a === "OVERDUE" ? "Mark Overdue" : "Mark Pending",
        );
      } else {
        await changeStatus(a);
      }
    }
  };
  const eb = async () => {
    if (!ec) {
      return void eh("Please select a payment method.");
    }
    em(true);
    eh(null);
    try {
      const a = await fetch(`/api/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID", method: ec }),
      });
      if (!a.ok) {
        const e = await a.json().catch(() => null);
        throw Error(typeof e?.error == "string" ? e.error : "Failed to generate receipt");
      }
      const t = await a.json();
      A(t);
      ei(false);
      window.open(`/api/receipts/${id}/pdf`, "_blank");
    } catch (e) {
      eh(e instanceof Error ? e.message : "Failed to generate receipt");
    } finally {
      em(false);
    }
  };
  const ej = async () => {
    ep("Delete this payment?", async () => {
      await fetch(`/api/payments/${id}`, { method: "DELETE" });
      E.back();
    });
  };
  const eN = C ? Number(C.amount) * (Number(U) / 100) : 0;
  const ey = async () => {
    G(true);
    J(null);
    try {
      const a = await fetch("/api/late-fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId: id, percentage: Number(U) }),
      });
      if (!a.ok) {
        const e = await a.json();
        throw Error(e?.error ?? "Failed to add late fee");
      }
      $(false);
      _("5");
      ex();
    } catch (e) {
      J(e instanceof Error ? e.message : "Failed to add late fee");
    } finally {
      G(false);
    }
  };
  const eE = async () => {
    if (q && Q) {
      el(true);
      try {
        await fetch(`/api/late-fees/${q.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ waivedBy: Q, notes: ee || null }),
        });
        X(null);
        ex();
      } finally {
        el(false);
      }
    }
  };
  const eC = async (e) => {
    ep("Delete this late fee?", async () => {
      await fetch(`/api/late-fees/${e}`, { method: "DELETE" });
      ex();
    });
  };
  return w ? (
    <div className="p-6 animate-pulse">
      <div className="h-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
    </div>
  ) : C ? (
    <div className="flex-1 p-4 md:p-6 max-w-2xl space-y-6">
      <Card>
        <CardContent className="p-4 sm:p-6 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-xl font-bold">{formatCurrency(Number(C.amount))}</h2>
                <StatusBadge status={C.status} />
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">{"Tenant: "}</span>
                  <Link
                    href={`/tenants/${C.lease.tenant.id}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {C.lease.tenant.firstName} {C.lease.tenant.lastName}
                  </Link>
                </div>
                <div>
                  <span className="text-muted-foreground">{"Unit: "}</span>
                  <Link
                    href={`/units/${C.lease.unit.id}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {C.lease.unit.property.name}
                    {" · Unit "}
                    {C.lease.unit.unitNumber}
                  </Link>
                </div>
                <div>
                  <span className="text-muted-foreground">{"Lease: "}</span>
                  <Link
                    href={`/leases/${C.lease.id}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    View Lease
                  </Link>
                </div>
                <div>
                  <span className="text-muted-foreground">{"Due: "}</span>
                  <span className="font-medium">{formatDate(C.dueDate)}</span>
                </div>
                {C.paidDate && (
                  <div>
                    <span className="text-muted-foreground">{"Paid: "}</span>
                    <span className="font-medium">{formatDate(C.paidDate)}</span>
                  </div>
                )}
                {C.status === "PARTIAL" && (
                  <div>
                    <span className="text-muted-foreground">{"Received: "}</span>
                    <span className="font-medium">{formatCurrency(receivedOf(C))}</span>
                    <span className="text-muted-foreground">{" · Balance: "}</span>
                    <span className="font-medium">{formatCurrency(balanceOf(C))}</span>
                  </div>
                )}
                {C.method && (
                  <div>
                    <span className="text-muted-foreground">{"Method: "}</span>
                    <span className="font-medium capitalize">
                      {C.method.replace("_", " ").toLowerCase()}
                    </span>
                  </div>
                )}
                {C.notes && (
                  <div>
                    <span className="text-muted-foreground">{"Notes: "}</span>
                    <span>{C.notes}</span>
                  </div>
                )}
                {C.receiptNumber && (
                  <div>
                    <span className="text-muted-foreground">{"Receipt: "}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 px-2 py-0.5 font-mono text-xs text-blue-700 dark:text-blue-400 font-medium">
                      <Receipt className="w-3 h-3" />
                      {C.receiptNumber}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {C.status !== "PAID" && (
                <Button size="sm" onClick={eg} className="bg-emerald-600 hover:bg-emerald-700">
                  <Check className="w-4 h-4" />
                  {" Mark Paid"}
                </Button>
              )}
              <Select value={C.status} onValueChange={ev}>
                <SelectTrigger aria-label="Payment status" className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="OVERDUE">Overdue</SelectItem>
                  <SelectItem value="PARTIAL">Partial</SelectItem>
                </SelectContent>
              </Select>
              {statusError && (
                <p className="w-36 text-xs text-red-600 dark:text-red-400">{statusError}</p>
              )}
              {C.status === "PAID" &&
                (C.receiptNumber ? (
                  <>
                    <Button variant="outline" size="sm" asChild={true}>
                      <Link href={`/billing/receipts/${id}`} target="_blank">
                        <Eye className="w-4 h-4" />
                        {" View Receipt"}
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild={true}>
                      <a href={`/api/receipts/${id}/pdf`} target="_blank" rel="noopener noreferrer">
                        <DownloadSimple className="w-4 h-4" />
                        {" Download PDF"}
                      </a>
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      ed(C?.method ?? "");
                      eh(null);
                      ei(true);
                    }}
                  >
                    <Receipt className="w-4 h-4" />
                    {" Generate Receipt"}
                  </Button>
                ))}
              {!hasTaxInvoice && (
                <Button variant="outline" size="sm" onClick={ej} className="text-red-600">
                  <Trash className="w-4 h-4" />
                  {" Delete"}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      <PaymentVatCard
        paymentId={id}
        refreshKey={`${C.status}|${C.amount}|${C.paidDate ?? ""}|${C.dueDate}`}
        onInvoiceState={setHasTaxInvoice}
        onChanged={async () => {
          const response = await fetch(`/api/payments/${id}`);
          if (response.ok) {
            A(await response.json());
          }
        }}
      />
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Warning className="w-4 h-4 text-red-500" />
            {" Late Fees"}
            {T.length > 0 && (
              <span className="text-sm font-normal text-muted-foreground">({T.length})</span>
            )}
          </CardTitle>
          {C.status === "OVERDUE" && (
            <Button
              size="sm"
              onClick={() => {
                J(null);
                $(true);
              }}
            >
              <Plus className="w-4 h-4" />
              {" Add Late Fee"}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {z ? (
            <div className="animate-pulse space-y-2">
              {[1, 2].map((e) => (
                <div key={e} className="h-12 bg-zinc-100 dark:bg-zinc-800 rounded-md" />
              ))}
            </div>
          ) : T.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No late fees recorded</p>
          ) : (
            <div className="space-y-2">
              {T.map((e) => (
                <div
                  key={e.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${e.waivedAt ? "opacity-60" : ""}`}
                >
                  <div>
                    <p className="text-sm font-semibold">{formatCurrency(Number(e.amount))}</p>
                    <p className="text-xs text-muted-foreground">
                      {Number(e.percentage)}% of payment amount
                    </p>
                    {e.waivedAt && (
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        {"Waived "}
                        {e.waivedBy ? `by ${e.waivedBy}` : ""}
                        {" on "}
                        {formatDate(e.waivedAt)}
                      </p>
                    )}
                    {e.notes && <p className="text-xs text-muted-foreground">{e.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    {!e.waivedAt && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-7 gap-1"
                        onClick={() => {
                          X(e);
                          Y("");
                          ea("");
                        }}
                      >
                        <ShieldSlash className="w-3 h-3" />
                        {" Waive"}
                      </Button>
                    )}
                    <Button aria-label="Delete late fee"
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                      onClick={() => eC(e.id)}
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog open={O} onOpenChange={$}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Late Fee</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="payment-detail-percentage">Percentage (%)</Label>
              <Input id="payment-detail-percentage"
                type="number"
                min={0.01}
                step={0.01}
                value={U}
                onChange={(e) => _(e.target.value)}
              />
            </div>
            {C && Number(U) > 0 && (
              <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3">
                <p className="text-xs text-muted-foreground">Calculated amount</p>
                <p className="text-lg font-bold text-red-600 dark:text-red-400">
                  {formatCurrency(eN)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {Number(U)}
                  {"% of "}
                  {formatCurrency(Number(C.amount))}
                </p>
              </div>
            )}
            {K && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {K}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => $(false)} disabled={W}>
              Cancel
            </Button>
            <Button
              onClick={ey}
              disabled={W || !U || 0 >= Number(U)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {W ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Adding..."}
                </>
              ) : (
                "Add Late Fee"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!q}
        onOpenChange={(e) => {
          if (!e) {
            X(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Waive Late Fee</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {q && (
              <div className="bg-zinc-50 dark:bg-zinc-900 border rounded-lg px-4 py-3 text-sm">
                {"Fee amount: "}
                <span className="font-semibold">{formatCurrency(Number(q.amount))}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="payment-detail-waived-by">Waived By *</Label>
              <Input id="payment-detail-waived-by"
                value={Q}
                onChange={(e) => Y(e.target.value)}
                placeholder="Name or employee ID"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="payment-detail-notes">Notes</Label>
              <Input id="payment-detail-notes"
                value={ee}
                onChange={(e) => ea(e.target.value)}
                placeholder="Reason for waiving..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => X(null)} disabled={et}>
              Cancel
            </Button>
            <Button
              onClick={eE}
              disabled={et || !Q}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {et ? "Waiving..." : "Waive Fee"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Z} onOpenChange={V}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Mark Payment as Paid</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Payment Method *</Label>
              <Select value={M} onValueChange={D}>
                <SelectTrigger aria-label="Payment Method">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="CARD">Card</SelectItem>
                  <SelectItem value="CHEQUE">Cheque (PDC)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="payment-detail-date-paid">Date Paid</Label>
              <Input id="payment-detail-date-paid" type="date" value={L} onChange={(e) => S(e.target.value)} />
            </div>
            {R && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {R}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => V(false)} disabled={k}>
              Cancel
            </Button>
            <Button
              onClick={ef}
              disabled={k || !M}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {k ? (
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
      <Dialog open={es} onOpenChange={ei}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Generate Receipt</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Confirm how this payment was received. It will appear on the receipt.
            </p>
            <div className="space-y-1.5">
              <Label>Payment Method *</Label>
              <Select value={ec} onValueChange={ed}>
                <SelectTrigger aria-label="Payment Method">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="CARD">Card</SelectItem>
                  <SelectItem value="CHEQUE">Cheque (PDC)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {eu && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-md px-3 py-2">
                {eu}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => ei(false)} disabled={eo}>
              Cancel
            </Button>
            <Button
              onClick={eb}
              disabled={eo || !ec}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {eo ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Generating..."}
                </>
              ) : (
                "Generate & Download"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={partialOpen} onOpenChange={setPartialOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Record Part Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              {"Total received so far on this "}
              {formatCurrency(Number(C.amount))}
              {" bill. Use Mark Paid once the full amount is in."}
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="payment-detail-amount-received">Amount Received (AED) *</Label>
              <Input id="payment-detail-amount-received"
                type="number"
                min={0.01}
                step={0.01}
                value={partialAmount}
                onChange={(e) => setPartialAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="payment-detail-date-received">Date Received</Label>
              <Input id="payment-detail-date-received" type="date" value={partialDate} onChange={(e) => setPartialDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Payment Method *</Label>
              <Select value={partialMethod} onValueChange={setPartialMethod}>
                <SelectTrigger aria-label="Payment Method">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="CARD">Card</SelectItem>
                  <SelectItem value="CHEQUE">Cheque (PDC)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {partialError && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-md px-3 py-2">
                {partialError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPartialOpen(false)} disabled={partialSaving}>
              Cancel
            </Button>
            <Button
              onClick={savePartial}
              disabled={partialSaving || !partialAmount || !partialMethod || !partialDate}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {partialSaving ? (
                <>
                  <CircleNotch className="w-4 h-4 animate-spin" />
                  {" Saving..."}
                </>
              ) : (
                "Save"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={en.open}
        description={en.message}
        confirmLabel={en.confirmLabel}
        onConfirm={() => {
          er((e) => ({ ...e, open: false }));
          en.onConfirm();
        }}
        onCancel={() => er((e) => ({ ...e, open: false }))}
      />
    </div>
  ) : (
    <div className="p-6 text-red-500">Payment not found.</div>
  );
}
