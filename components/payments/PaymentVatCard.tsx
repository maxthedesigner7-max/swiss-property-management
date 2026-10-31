"use client";
import { FileText, MinusCircle, Receipt, SealCheck } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency, formatDate } from "@/lib/utils";

interface CreditNote {
  id: string;
  number: string;
  issuedAt: string;
  reason: string;
  totalAmount: string;
}

interface VatBill {
  id: string;
  amount: string;
  netAmount: string | null;
  vatAmount: string;
  vatRate: number;
  vatTreatment: "EXEMPT" | "STANDARD" | "ZERO_RATED" | null;
  amountPaid: string;
  dueDate: string;
  taxInvoice: {
    id: string;
    number: string;
    issuedAt: string;
    supplyDate: string;
    totalAmount: string;
    creditNotes: CreditNote[];
  } | null;
}

/**
 * VAT and tax documents for one bill: the net / VAT / total split, the tax invoice and any
 * credit notes, and "Issue credit note". Loads its own data; `refreshKey` reloads it after
 * the bill changes. Reports whether a tax invoice exists (such bills can't be deleted).
 */
export function PaymentVatCard({
  paymentId,
  refreshKey,
  onInvoiceState,
  onChanged,
}: {
  paymentId: string;
  refreshKey: string;
  onInvoiceState?: (hasInvoice: boolean) => void;
  onChanged?: () => void;
}) {
  const router = useRouter();
  const [bill, setBill] = useState<VatBill | null>(null);
  const [creditOpen, setCreditOpen] = useState(false);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditReason, setCreditReason] = useState("");
  const [creditError, setCreditError] = useState("");
  const [crediting, setCrediting] = useState(false);
  const [invoiceError, setInvoiceError] = useState("");
  // Kept in a ref so a new callback each parent render doesn't refetch.
  const reportInvoice = useRef(onInvoiceState);
  reportInvoice.current = onInvoiceState;

  const load = useCallback(async () => {
    const response = await fetch(`/api/payments/${paymentId}`);
    if (response.ok) {
      const data = (await response.json()) as VatBill;
      setBill(data);
      reportInvoice.current?.(Boolean(data.taxInvoice));
    }
  }, [paymentId]);

  useEffect(() => {
    load().catch(() => {});
  }, [load, refreshKey]);

  if (!bill || (bill.vatTreatment == null && !bill.taxInvoice)) {
    return null;
  }

  const net = Number(bill.netAmount ?? bill.amount);
  const vat = Number(bill.vatAmount);
  const rateLabel = `${Math.round(bill.vatRate * 1000) / 10}%`;
  const invoice = bill.taxInvoice;
  const isTaxable = bill.vatTreatment === "STANDARD" || bill.vatTreatment === "ZERO_RATED";
  const creditVatPreview = Math.round(Number(creditAmount || 0) * bill.vatRate * 100) / 100;

  async function downloadInvoice() {
    setInvoiceError("");
    const response = await fetch(`/api/payments/${paymentId}/tax-invoice`);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setInvoiceError(data?.error ?? "Couldn't open the tax invoice.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    load().catch(() => {});
  }

  async function issueCredit() {
    setCreditError("");
    const amount = Number(creditAmount);
    if (!amount || amount <= 0) {
      return setCreditError("Enter the amount to credit, before VAT.");
    }
    if (creditReason.trim().length < 3) {
      return setCreditError("Give a reason — it is printed on the credit note.");
    }
    setCrediting(true);
    try {
      const response = await fetch(`/api/payments/${paymentId}/credit-note`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ netAmount: amount, reason: creditReason.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error ?? "Couldn't issue the credit note.");
      }
      setCreditOpen(false);
      window.open(`/api/tax-credit-notes/${data.id}/pdf`, "_blank");
      if (data.billRemoved) {
        router.push("/payments");
        return;
      }
      await load();
      onChanged?.();
    } catch (error) {
      setCreditError(error instanceof Error ? error.message : "Couldn't issue the credit note.");
    } finally {
      setCrediting(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Receipt className="h-4 w-4 text-blue-600 dark:text-blue-400" /> VAT
        </CardTitle>
        <Badge variant={bill.vatTreatment === "STANDARD" ? "default" : "secondary"}>
          {bill.vatTreatment === "STANDARD"
            ? `Standard rated ${rateLabel}`
            : bill.vatTreatment === "ZERO_RATED"
              ? "Zero rated"
              : "Exempt — residential"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid grid-cols-3 gap-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Amount excl. VAT</dt>
            <dd className="font-medium tabular-nums">{formatCurrency(net)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">VAT {isTaxable ? rateLabel : ""}</dt>
            <dd className="font-medium tabular-nums">{formatCurrency(vat)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Total</dt>
            <dd className="font-semibold tabular-nums">{formatCurrency(Number(bill.amount))}</dd>
          </div>
        </dl>

        {bill.vatTreatment === "EXEMPT" && !invoice && (
          <p className="text-xs text-muted-foreground">
            Residential rent is exempt from VAT, so this bill needs no tax invoice; the payment receipt is the document.
          </p>
        )}

        {isTaxable && !invoice && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--dash-card-border)] p-3 text-sm">
            <span className="text-muted-foreground">
              The tax invoice is issued on the due date ({formatDate(bill.dueDate)}) or when money is received.
            </span>
            {new Date(bill.dueDate) <= new Date() && (
              <Button size="sm" variant="outline" onClick={downloadInvoice}>
                <FileText className="h-4 w-4" /> Issue tax invoice
              </Button>
            )}
          </div>
        )}

        {invoice && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-sm dark:border-emerald-500/25 dark:bg-emerald-500/10">
              <span className="flex items-center gap-2">
                <SealCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" weight="fill" />
                <span>
                  Tax invoice <b className="font-mono">{invoice.number}</b> · issued {formatDate(invoice.issuedAt)} · supply{" "}
                  {formatDate(invoice.supplyDate)}
                </span>
              </span>
              <Button size="sm" variant="outline" onClick={downloadInvoice}>
                <FileText className="h-4 w-4" /> Tax invoice PDF
              </Button>
            </div>
            {invoice.creditNotes.length > 0 && (
              <ul className="space-y-2">
                {invoice.creditNotes.map((note) => (
                  <li
                    key={note.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--dash-card-border)] p-3 text-sm"
                  >
                    <span>
                      Credit note <b className="font-mono">{note.number}</b> · {formatDate(note.issuedAt)} · −
                      {formatCurrency(Number(note.totalAmount))}
                      <span className="block text-xs text-muted-foreground">{note.reason}</span>
                    </span>
                    <Button size="sm" variant="outline" asChild>
                      <a href={`/api/tax-credit-notes/${note.id}/pdf`} target="_blank" rel="noopener noreferrer">
                        <FileText className="h-4 w-4" /> PDF
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {net > 0 && (
              <Button
                size="sm"
                variant="outline"
                className="text-red-700 dark:text-red-300"
                onClick={() => {
                  setCreditAmount(String(net));
                  setCreditReason("");
                  setCreditError("");
                  setCreditOpen(true);
                }}
              >
                <MinusCircle className="h-4 w-4" /> Issue credit note
              </Button>
            )}
            <p className="text-xs text-muted-foreground">
              An issued tax invoice can't be edited or deleted. To reduce or cancel this bill, issue a credit note.
            </p>
          </div>
        )}
        {invoiceError && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {invoiceError}
          </p>
        )}
      </CardContent>

      <Dialog open={creditOpen} onOpenChange={setCreditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Issue tax credit note</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Reduces tax invoice {invoice?.number} and this bill. Credit the full amount ({formatCurrency(net)}) to
              cancel it. UAE rules: issue within 14 days of the change.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="credit-amount">Amount to credit (excl. VAT)</Label>
              <Input
                id="credit-amount"
                type="number"
                step="0.01"
                min="0"
                max={net}
                value={creditAmount}
                onChange={(event) => setCreditAmount(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                VAT credited: {formatCurrency(creditVatPreview)} · total{" "}
                {formatCurrency(Number(creditAmount || 0) + creditVatPreview)}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="credit-reason">Reason</Label>
              <Textarea
                id="credit-reason"
                placeholder="e.g. Rent discount agreed for October; lease terminated early"
                value={creditReason}
                onChange={(event) => setCreditReason(event.target.value)}
              />
            </div>
            {creditError && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {creditError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={issueCredit} disabled={crediting} className="bg-red-600 hover:bg-red-700">
              {crediting ? "Issuing…" : "Issue credit note"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
