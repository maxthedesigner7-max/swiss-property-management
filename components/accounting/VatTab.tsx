"use client";
import {
  ArrowSquareOut,
  CalendarCheck,
  CircleNotch,
  DownloadSimple,
  FileText,
  HandCoins,
  Info,
  Receipt,
  Scales,
  Warning,
} from "@phosphor-icons/react";
import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatTile } from "@/components/ui/stat-tile";
import { formatCurrency } from "@/lib/utils";

interface VatReturn {
  period: { from: string; to: string; dueDate: string };
  vatActive: boolean;
  company: { legalName: string; trn: string | null; vatRegistered: boolean };
  boxes: {
    box1: { emirate: string; net: number; vat: number }[];
    box4ZeroRated: number;
    box5Exempt: number;
    box8Net: number;
    box8Vat: number;
    box9Net: number;
    box9Vat: number;
    box12DueTax: number;
    box13Recoverable: number;
    box14Payable: number;
  };
  invoices: {
    id: string;
    number: string;
    supplyDate: string;
    recipientName: string;
    emirate: string;
    vatTreatment: string;
    net: number;
    vat: number;
    total: number;
    paymentId: string | null;
  }[];
  creditNotes: {
    id: string;
    number: string;
    issuedAt: string;
    invoiceNumber: string;
    recipientName: string;
    reason: string;
    net: number;
    vat: number;
    total: number;
  }[];
  costs: { date: string; description: string; property: string | null; net: number; vat: number; recoverable: "YES" | "NO" | "APPORTION" }[];
  otherIncomeCount: number;
  warnings: {
    blockedInputVat: number;
    apportionInputVat: number;
    shortStayBookings: number;
    billsWithoutVatStatus: number;
    receivedWithoutVat: number;
    leasesToReview: number;
  };
  periods: { from: string; to: string; dueDate: string }[];
}

function day(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dubai" });
}

function periodLabel(period: { from: string; to: string }) {
  const from = new Date(`${period.from}T00:00:00+04:00`);
  const last = new Date(new Date(`${period.to}T00:00:00+04:00`).getTime() - 1);
  const month = (date: Date) => date.toLocaleDateString("en-GB", { month: "short", timeZone: "Asia/Dubai" });
  const year = last.toLocaleDateString("en-GB", { year: "numeric", timeZone: "Asia/Dubai" });
  return month(from) === month(last) ? `${month(from)} ${year}` : `${month(from)} – ${month(last)} ${year}`;
}

const RECOVERABLE_LABEL = { YES: "Recoverable", NO: "Not recoverable", APPORTION: "Apportion" } as const;
const RECOVERABLE_VARIANT = { YES: "success", NO: "secondary", APPORTION: "warning" } as const;

/** Accounting > VAT: the VAT return for a tax period (VAT 201 layout) and the documents behind it. */
export function VatTab() {
  const [periodFrom, setPeriodFrom] = useState<string | null>(null);
  const [data, setData] = useState<VatReturn | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`/api/vat/return${periodFrom ? `?date=${periodFrom}` : ""}`)
      .then(async (response) => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(body?.error ?? "Couldn't load the VAT return.");
        }
        return body as VatReturn;
      })
      .then((body) => !cancelled && setData(body))
      .catch((loadError) => !cancelled && setError(loadError.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [periodFrom]);

  if (!data) {
    return (
      <Card className="flex items-center gap-2 p-6 text-sm text-zinc-500 dark:text-zinc-400">
        {error ? <Warning className="h-4 w-4 text-red-600" /> : <CircleNotch className="h-4 w-4 animate-spin" />}
        {error || "Loading VAT return…"}
      </Card>
    );
  }

  const selected = data.periods.find((period) => period.from === toIso(data.period.from)) ?? null;
  const { boxes } = data;
  const csvHref = `/api/vat/return?date=${toIso(data.period.from)}&format=csv`;
  const emiratesWithSupplies = boxes.box1.filter((row) => row.net !== 0 || row.vat !== 0);

  return (
    <div className="space-y-6">
      {!data.company.vatRegistered && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          <Info className="mt-0.5 h-5 w-5 shrink-0" weight="fill" />
          <p>
            VAT is not switched on yet, so no VAT is charged and this return stays empty. Once the FTA issues the TRN,
            enter it under{" "}
            <Link href="/account?tab=company" className="font-semibold underline">
              Account → Company &amp; VAT
            </Link>
            .
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Select value={selected?.from ?? toIso(data.period.from)} onValueChange={(value) => setPeriodFrom(value)}>
            <SelectTrigger className="w-60" aria-label="Tax period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {data.periods.map((period) => (
                <SelectItem key={period.from} value={period.from}>
                  {periodLabel(period)}
                </SelectItem>
              ))}
              {!selected && <SelectItem value={toIso(data.period.from)}>{periodLabel({ from: toIso(data.period.from), to: toIso(data.period.to) })}</SelectItem>}
            </SelectContent>
          </Select>
          {loading && <CircleNotch className="h-4 w-4 animate-spin text-zinc-400" aria-label="Loading" />}
        </div>
        <Button variant="outline" asChild>
          <a href={csvHref}>
            <DownloadSimple className="mr-2 h-4 w-4" /> Download working sheet (CSV)
          </a>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile index={0} tone="blue" icon={<Receipt />} label="VAT charged (output)" value={boxes.box12DueTax} format={formatCurrency} />
        <StatTile index={1} tone="emerald" icon={<HandCoins />} label="VAT on costs (recoverable)" value={boxes.box13Recoverable} format={formatCurrency} />
        <StatTile
          index={2}
          tone={boxes.box14Payable < 0 ? "sky" : "violet"}
          icon={<Scales />}
          label={boxes.box14Payable < 0 ? "VAT refundable" : "VAT payable"}
          value={Math.abs(boxes.box14Payable)}
          format={formatCurrency}
        />
        <StatTile
          index={3}
          tone="amber"
          icon={<CalendarCheck />}
          label="Return & payment due"
          text={day(data.period.dueDate)}
          sub="28 days after the period ends"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-[var(--dash-card-border)] px-5 py-4">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">VAT return (VAT 201 layout)</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Figures to enter on EmaraTax for {periodLabel({ from: toIso(data.period.from), to: toIso(data.period.to) })}. Built
            from issued tax invoices and credit notes. Swiss Properties only (Swiss Homes is not VAT registered).
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 dark:text-zinc-400">
                <th className="px-5 py-2 font-medium">Box</th>
                <th className="px-5 py-2 font-medium">Description</th>
                <th className="px-5 py-2 text-right font-medium">Amount (AED)</th>
                <th className="px-5 py-2 text-right font-medium">VAT (AED)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--dash-card-border)]">
              {(emiratesWithSupplies.length ? emiratesWithSupplies : boxes.box1.filter((row) => row.emirate === "Ajman")).map((row) => (
                <BoxRow
                  key={row.emirate}
                  box={`1${"abcdefg"[boxes.box1.findIndex((item) => item.emirate === row.emirate)]}`}
                  label={`Standard rated supplies in ${row.emirate}`}
                  amount={row.net}
                  vat={row.vat}
                />
              ))}
              <BoxRow box="4" label="Zero rated supplies" amount={boxes.box4ZeroRated} />
              <BoxRow box="5" label="Exempt supplies (residential rent)" amount={boxes.box5Exempt} />
              <BoxRow box="8" label="Totals" amount={boxes.box8Net} vat={boxes.box8Vat} strong />
              <BoxRow box="9" label="Standard rated expenses" amount={boxes.box9Net} vat={boxes.box9Vat} />
              <BoxRow box="12" label="Total value of due tax for the period" vat={boxes.box12DueTax} />
              <BoxRow box="13" label="Total value of recoverable tax for the period" vat={boxes.box13Recoverable} />
              <BoxRow box="14" label="Payable tax for the period" vat={boxes.box14Payable} strong />
            </tbody>
          </table>
        </div>
      </Card>

      <Warnings data={data} />

      <Card className="overflow-hidden">
        <div className="border-b border-[var(--dash-card-border)] px-5 py-4">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Tax invoices ({data.invoices.length})</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Issued automatically on the due date, or when money is received earlier.
          </p>
        </div>
        {data.invoices.length === 0 ? (
          <p className="px-5 py-6 text-sm text-zinc-500 dark:text-zinc-400">No tax invoices in this period.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-500 dark:text-zinc-400">
                  <th className="px-5 py-2 font-medium">Invoice</th>
                  <th className="px-5 py-2 font-medium">Supply date</th>
                  <th className="px-5 py-2 font-medium">Customer</th>
                  <th className="px-5 py-2 text-right font-medium">Net</th>
                  <th className="px-5 py-2 text-right font-medium">VAT</th>
                  <th className="px-5 py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dash-card-border)]">
                {data.invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="px-5 py-2.5">
                      {invoice.paymentId ? (
                        <a
                          className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline dark:text-brand-300"
                          href={`/api/payments/${invoice.paymentId}/tax-invoice`}
                        >
                          <FileText className="h-4 w-4" /> {invoice.number}
                        </a>
                      ) : (
                        <span className="font-medium">{invoice.number}</span>
                      )}
                    </td>
                    <td className="px-5 py-2.5 text-zinc-600 dark:text-zinc-300">{day(invoice.supplyDate)}</td>
                    <td className="px-5 py-2.5">{invoice.recipientName}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums">{formatCurrency(invoice.net)}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums">{formatCurrency(invoice.vat)}</td>
                    <td className="px-5 py-2.5 text-right font-medium tabular-nums">{formatCurrency(invoice.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data.creditNotes.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-[var(--dash-card-border)] px-5 py-4">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Tax credit notes ({data.creditNotes.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-500 dark:text-zinc-400">
                  <th className="px-5 py-2 font-medium">Credit note</th>
                  <th className="px-5 py-2 font-medium">Issued</th>
                  <th className="px-5 py-2 font-medium">Invoice</th>
                  <th className="px-5 py-2 font-medium">Reason</th>
                  <th className="px-5 py-2 text-right font-medium">VAT</th>
                  <th className="px-5 py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dash-card-border)]">
                {data.creditNotes.map((note) => (
                  <tr key={note.id}>
                    <td className="px-5 py-2.5">
                      <a
                        className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline dark:text-brand-300"
                        href={`/api/tax-credit-notes/${note.id}/pdf`}
                      >
                        <FileText className="h-4 w-4" /> {note.number}
                      </a>
                    </td>
                    <td className="px-5 py-2.5 text-zinc-600 dark:text-zinc-300">{day(note.issuedAt)}</td>
                    <td className="px-5 py-2.5">{note.invoiceNumber}</td>
                    <td className="max-w-[260px] truncate px-5 py-2.5 text-zinc-600 dark:text-zinc-300" title={note.reason}>
                      {note.reason}
                    </td>
                    <td className="px-5 py-2.5 text-right tabular-nums">−{formatCurrency(note.vat)}</td>
                    <td className="px-5 py-2.5 text-right font-medium tabular-nums">−{formatCurrency(note.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-[var(--dash-card-border)] px-5 py-4">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">VAT paid on costs ({data.costs.length})</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Expenses and journal costs with a VAT amount. VAT on buildings that only earn exempt residential rent can't be
            recovered.
          </p>
        </div>
        {data.costs.length === 0 ? (
          <p className="px-5 py-6 text-sm text-zinc-500 dark:text-zinc-400">No costs with VAT in this period.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-500 dark:text-zinc-400">
                  <th className="px-5 py-2 font-medium">Date</th>
                  <th className="px-5 py-2 font-medium">Cost</th>
                  <th className="px-5 py-2 font-medium">Property</th>
                  <th className="px-5 py-2 text-right font-medium">VAT</th>
                  <th className="px-5 py-2 font-medium">Recovery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dash-card-border)]">
                {data.costs.map((cost, index) => (
                  <tr key={index}>
                    <td className="px-5 py-2.5 text-zinc-600 dark:text-zinc-300">{day(cost.date)}</td>
                    <td className="max-w-[280px] truncate px-5 py-2.5" title={cost.description}>
                      {cost.description}
                    </td>
                    <td className="px-5 py-2.5 text-zinc-600 dark:text-zinc-300">{cost.property ?? "General"}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums">{formatCurrency(cost.vat)}</td>
                    <td className="px-5 py-2.5">
                      <Badge variant={RECOVERABLE_VARIANT[cost.recoverable]}>{RECOVERABLE_LABEL[cost.recoverable]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="flex items-start gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        This is a working sheet to help prepare the return; the return itself is filed and paid on EmaraTax. Have your
        tax agent review apportionment and anything flagged above.
      </p>
    </div>
  );
}

function toIso(iso: string) {
  // A period boundary is midnight UAE time; give its UAE calendar date.
  return new Date(new Date(iso).getTime() + 4 * 3600 * 1000).toISOString().slice(0, 10);
}

function BoxRow({ box, label, amount, vat, strong }: { box: string; label: string; amount?: number; vat?: number; strong?: boolean }) {
  return (
    <tr className={strong ? "bg-zinc-50/70 font-semibold dark:bg-white/[0.03]" : undefined}>
      <td className="px-5 py-2.5 text-zinc-500 tabular-nums dark:text-zinc-400">{box}</td>
      <td className="px-5 py-2.5 text-zinc-800 dark:text-zinc-200">{label}</td>
      <td className="px-5 py-2.5 text-right tabular-nums">{amount === undefined ? "" : formatCurrency(amount)}</td>
      <td className="px-5 py-2.5 text-right tabular-nums">{vat === undefined ? "" : formatCurrency(vat)}</td>
    </tr>
  );
}

function Warnings({ data }: { data: VatReturn }) {
  const { warnings } = data;
  const items: { key: string; text: ReactNode }[] = [];
  if (warnings.billsWithoutVatStatus > 0) {
    items.push({
      key: "unstamped",
      text: (
        <>
          {warnings.billsWithoutVatStatus} bill{warnings.billsWithoutVatStatus === 1 ? " is" : "s are"} dated after VAT
          started but {warnings.billsWithoutVatStatus === 1 ? "was" : "were"} created without VAT.{" "}
          <Link href="/account?tab=company" className="font-semibold underline">
            Add VAT to open bills
          </Link>
          .
        </>
      ),
    });
  }
  if (warnings.receivedWithoutVat > 0) {
    items.push({
      key: "received-without-vat",
      text: `${formatCurrency(warnings.receivedWithoutVat)} of standard-rated rent dated after the VAT effective date was collected without VAT (the registration started before VAT was switched on here). VAT is still due on it — normally 5/105 of the amount. Agree with your tax agent how to declare it.`,
    });
  }
  if (warnings.leasesToReview > 0) {
    items.push({
      key: "review",
      text: (
        <>
          {warnings.leasesToReview} active lease{warnings.leasesToReview === 1 ? " has" : "s have"} a VAT treatment that
          differs from the unit type —{" "}
          <Link href="/account?tab=company" className="font-semibold underline">
            check them
          </Link>
          .
        </>
      ),
    });
  }
  if (warnings.apportionInputVat > 0) {
    items.push({
      key: "apportion",
      text: `${formatCurrency(warnings.apportionInputVat)} VAT on costs of mixed buildings or general overheads is not included in Box 9 — your tax agent should apportion it between taxable and exempt rent.`,
    });
  }
  if (warnings.blockedInputVat > 0) {
    items.push({
      key: "blocked",
      text: `${formatCurrency(warnings.blockedInputVat)} VAT on costs of residential-only buildings can't be recovered and is left out.`,
    });
  }
  if (warnings.shortStayBookings > 0) {
    items.push({
      key: "short-stays",
      text: `${warnings.shortStayBookings} short-stay booking${warnings.shortStayBookings === 1 ? "" : "s"} (holiday homes) checked in this period. Holiday-home lets are usually standard rated — they are not included here, add them with your tax agent.`,
    });
  }
  if (items.length === 0) {
    return null;
  }
  return (
    <Card className="p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <Warning className="h-4 w-4 text-amber-600 dark:text-amber-400" weight="fill" /> Check before filing
      </h3>
      <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
        {items.map((item) => (
          <li key={item.key} className="flex gap-2">
            <ArrowSquareOut className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
