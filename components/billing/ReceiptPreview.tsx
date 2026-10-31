"use client";
// Reconstructed from the production build (module 959762).
import { ArrowLeft, CheckCircle, DownloadSimple } from "@phosphor-icons/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BUSINESS_TIME_ZONE } from "@/lib/dates";
import { formatCurrency, formatDate } from "@/lib/utils";
export function ReceiptPreview({ payment }) {
  var c;
  const d = `${payment.lease.tenant.firstName} ${payment.lease.tenant.lastName}`;
  const m = payment.lease.unit.property;
  // The month the bill is for (it showed the lease's start month), in UAE time.
  const o = new Date(payment.dueDate).toLocaleDateString("en-AE", {
    month: "long",
    year: "numeric",
    timeZone: BUSINESS_TIME_ZONE,
  });
  return (
    <div className="flex-1 p-6">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild={true}>
          <Link href={`/payments/${payment.id}`}>
            <ArrowLeft className="w-4 h-4" />
            Back to Payment
          </Link>
        </Button>
        {payment.receiptNumber && (
          <Button asChild={true}>
            <a href={`/api/receipts/${payment.id}/pdf`} download={true}>
              <DownloadSimple className="w-4 h-4" />
              Download PDF
            </a>
          </Button>
        )}
      </div>
      <div className="max-w-2xl mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-blue-600 text-white px-8 py-6">
          <p className="text-blue-200 text-sm font-medium uppercase tracking-wide">
            Swiss Properties
          </p>
          <h1 className="text-2xl font-bold mt-1">Payment Receipt</h1>
          <div className="mt-4 flex items-center gap-4 text-sm">
            <div>
              <p className="text-blue-200 text-xs uppercase">Receipt No.</p>
              <p className="font-semibold">{payment.receiptNumber ?? "Pending"}</p>
            </div>
            <div>
              <p className="text-blue-200 text-xs uppercase">Date Issued</p>
              <p className="font-semibold">
                {formatDate(payment.receiptGeneratedAt ?? payment.paidDate)}
              </p>
            </div>
          </div>
        </div>
        <div className="px-8 py-6 space-y-6">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg px-4 py-2">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm font-medium">Payment Confirmed</span>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">
              Tenant
            </h3>
            <p className="font-medium text-zinc-900 dark:text-zinc-100">{d}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">
              Property
            </h3>
            <p className="font-medium text-zinc-900 dark:text-zinc-100">{m.name}</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {m.street}
              {", "}
              {m.zip} {m.city}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {"Unit "}
              {payment.lease.unit.unitNumber}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide mb-2">
              Payment Details
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Period</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{o}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Due Date</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {formatDate(payment.dueDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Date Paid</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {formatDate(payment.paidDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Payment Method</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {(c = payment.method)
                    ? ({
                        BANK_TRANSFER: "Bank Transfer",
                        CASH: "Cash",
                        CARD: "Card",
                        CHEQUE: "Cheque (PDC)",
                      }[c] ?? c)
                    : "—"}
                </span>
              </div>
              {payment.notes && (
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Notes</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {payment.notes}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg px-6 py-4 flex items-center justify-between">
            <span className="font-semibold text-blue-900 dark:text-blue-300">Total Received</span>
            <span className="text-2xl font-bold text-blue-700 dark:text-blue-400">
              {formatCurrency(Number(payment.amount))}
            </span>
          </div>
          <p className="text-center text-xs text-zinc-400 dark:text-zinc-500 pt-2">
            Thank you for your payment. Please keep this receipt for your records.
          </p>
        </div>
      </div>
    </div>
  );
}
