import { ArrowLeft, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Company } from "@/lib/company";
import { formatTrn } from "@/lib/company";
import type { ReceiptData } from "@/lib/pdf/receipt-data";

/*
 * The receipt on screen, laid out like the PDF (letterhead, parties, line, totals, amount in
 * words, payment details, stamp). The "paper" stays white in dark mode, so its colours are
 * fixed hex values rather than theme classes.
 */

function money(amount: number) {
  return amount.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function day(value: string | null, month: "short" | "long" = "short") {
  return value
    ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month, year: "numeric", timeZone: "Asia/Dubai" })
    : "—";
}

export function ReceiptPreview({ receipt, company }: { receipt: ReceiptData; company: Company }) {
  const tenant = receipt.lease.tenant;
  const tenantName = tenant.companyName || `${tenant.firstName} ${tenant.lastName}`;
  const unit = receipt.lease.unit;
  const property = unit.property;
  const hasVat = receipt.vatAmount > 0 && Boolean(company.trn);
  const rentLabel =
    receipt.periodMonths === 1 ? "Monthly rent" : receipt.periodMonths === 12 ? "Annual rent" : `Rent — ${receipt.periodMonths} months`;
  const address = [property.street, property.city, property.emirate]
    .filter((part, index, parts) => part && parts.findIndex((other) => other?.toLowerCase() === part.toLowerCase()) === index)
    .join(", ");
  const label = "text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]";
  return (
    <div className="flex-1 p-4 sm:p-6">
      <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild={true}>
          <Link href={`/payments/${receipt.id}`}>
            <ArrowLeft className="h-4 w-4" />
            Back to payment
          </Link>
        </Button>
        <Button asChild={true}>
          <a href={`/api/receipts/${receipt.id}/pdf`} download={true}>
            <DownloadSimple className="h-4 w-4" />
            Download PDF
          </a>
        </Button>
      </div>

      <article className="mx-auto max-w-3xl rounded-lg bg-[#ffffff] px-5 py-6 text-[#16181d] shadow-[0_1px_3px_rgb(0_0_0/0.12),0_12px_32px_-12px_rgb(0_0_0/0.25)] ring-1 ring-black/5 sm:px-10 sm:py-9">
        {/* Letterhead */}
        <header>
          <div className="flex items-center justify-between gap-4">
            <img src="/logo_cropped.png" alt={company.legalName} className="h-9 w-auto sm:h-11" />
            <div className="text-right">
              <img src="/brand/arabic-name.png" alt="" className="ml-auto h-[18px] w-auto sm:h-5" />
              <p className="mt-1 text-[9px] font-bold tracking-[0.16em] text-[#16181d] sm:text-[10px]">
                {company.legalName.toUpperCase()}
              </p>
              <p className="font-serif text-[11px] font-bold italic text-[#B4560E]">The Peak of Luxury Living.</p>
            </div>
          </div>
          <div className="mt-3 h-[2px] bg-[#E37016]" />
          <div className="mt-[2px] h-px bg-[#16181d]" />
        </header>

        {/* Title + meta */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-[0.06em] sm:text-[28px]">PAYMENT RECEIPT</h1>
            <p className="mt-0.5 text-sm text-[#6b7280]">Official receipt for rent received</p>
          </div>
          <dl className="w-full overflow-hidden rounded-md border border-[#e3e5e8] text-sm sm:w-72">
            {(
              [
                ["Receipt no.", receipt.receiptNumber ?? "—"],
                ["Date", day(receipt.receiptGeneratedAt ?? receipt.paidDate, "long")],
                ["Status", "PAID"],
                ...(hasVat ? [["Supplier TRN", formatTrn(company.trn)]] : []),
              ] as [string, string][]
            ).map(([key, value]) => (
              <div key={key} className="flex border-b border-[#e3e5e8] last:border-b-0">
                <dt className={`w-28 shrink-0 bg-[#f7f7f6] px-3 py-2 ${label}`}>{key}</dt>
                <dd className="flex-1 px-3 py-2 text-right font-semibold">
                  {key === "Status" ? (
                    <span className="rounded-full bg-[#ecfdf3] px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#15803d]">
                      PAID IN FULL
                    </span>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Parties */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <section className="rounded-md border border-[#e3e5e8] border-t-[3px] border-t-[#E37016] p-4">
            <h2 className={`${label} !text-[#B4560E]`}>Received from</h2>
            <p className="mt-1.5 text-base font-bold">{tenantName}</p>
            <div className="mt-1 space-y-0.5 text-[13px] text-[#374151]">
              {tenant.companyName && (
                <p>
                  Attn: {tenant.firstName} {tenant.lastName}
                </p>
              )}
              {tenant.phone && <p>Tel {tenant.phone}</p>}
              {tenant.email && <p>{tenant.email}</p>}
              {tenant.trn && <p className="font-semibold">TRN {formatTrn(tenant.trn)}</p>}
            </div>
          </section>
          <section className="rounded-md border border-[#e3e5e8] border-t-[3px] border-t-[#E37016] p-4">
            <h2 className={`${label} !text-[#B4560E]`}>Property</h2>
            <p className="mt-1.5 text-base font-bold">{property.name}</p>
            <div className="mt-1 space-y-0.5 text-[13px] text-[#374151]">
              <p>
                Unit {unit.unitNumber}
                {unit.floor != null ? `, Floor ${unit.floor}` : ""}
              </p>
              <p>{address}, United Arab Emirates</p>
            </div>
          </section>
        </div>

        {/* Line */}
        <div className="mt-6 overflow-x-auto rounded-md border border-[#e3e5e8]">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-[#16181d] text-left text-[10px] uppercase tracking-[0.08em] text-[#ffffff]">
              <tr>
                <th className="px-3 py-2.5 font-semibold">#</th>
                <th className="px-3 py-2.5 font-semibold">Description</th>
                <th className="px-3 py-2.5 font-semibold">Period</th>
                <th className="px-3 py-2.5 text-right font-semibold">Amount (AED)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-3 py-3 align-top text-[#6b7280]">1</td>
                <td className="px-3 py-3">
                  <p className="font-semibold">{rentLabel}</p>
                  <p className="text-xs text-[#6b7280]">
                    {property.name} · Unit {unit.unitNumber}
                  </p>
                </td>
                <td className="px-3 py-3 align-top">
                  {day(receipt.periodFrom)} – {day(receipt.periodTo)}
                </td>
                <td className="px-3 py-3 text-right align-top font-semibold tabular-nums">
                  {money(hasVat ? receipt.netAmount : receipt.amount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Words + totals */}
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex-1 rounded-md border-l-[3px] border-[#E37016] bg-[#fdf3ea] p-3.5">
            <p className={`${label} !text-[#B4560E]`}>Amount in words</p>
            <p className="mt-1 text-sm italic">UAE {receipt.amountInWords}</p>
          </div>
          <div className="sm:w-72">
            {hasVat && (
              <div className="space-y-1 px-1 pb-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6b7280]">Amount excl. VAT</span>
                  <span className="font-semibold tabular-nums">AED {money(receipt.netAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b7280]">VAT {Math.round(receipt.vatRate * 1000) / 10}%</span>
                  <span className="font-semibold tabular-nums">AED {money(receipt.vatAmount)}</span>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between rounded-md border-l-4 border-[#E37016] bg-[#16181d] px-3.5 py-3 text-[#ffffff]">
              <span className="text-[11px] font-bold tracking-[0.1em]">TOTAL RECEIVED</span>
              <span className="text-lg font-bold tabular-nums">AED {money(receipt.amount)}</span>
            </div>
          </div>
        </div>

        {/* Payment details */}
        <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-md border border-[#e3e5e8] sm:grid-cols-4">
          {(
            [
              ["Payment method", receipt.methodLabel ?? "—"],
              ["Date received", day(receipt.paidDate)],
              ["Bill due date", day(receipt.dueDate)],
              receipt.taxInvoiceNumber ? ["Tax invoice", receipt.taxInvoiceNumber] : ["Balance due", "AED 0.00"],
            ] as [string, string][]
          ).map(([key, value]) => (
            <div key={key} className="border-[#e3e5e8] px-3 py-2.5 odd:border-r sm:border-r sm:last:border-r-0">
              <dt className={label}>{key}</dt>
              <dd className="mt-0.5 text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {receipt.notes && (
          <div className="mt-4 rounded-md border border-[#e3e5e8] p-3">
            <p className={label}>Notes</p>
            <p className="mt-1 text-sm text-[#374151]">{receipt.notes}</p>
          </div>
        )}

        {/* QR, signature, stamp */}
        <div className="mt-7 flex items-end gap-5">
          {receipt.qrDataUrl && (
            <div className="hidden w-24 shrink-0 text-center sm:block">
              <img src={receipt.qrDataUrl} alt="QR code with the receipt details" className="mx-auto h-20 w-20" />
              <p className="mt-1 text-[9px] text-[#6b7280]">Scan for receipt details</p>
            </div>
          )}
          <div className="relative flex-1">
            <div className="absolute -top-3 left-1/3 -rotate-[9deg] rounded-md border-[2.5px] border-[#15803d] px-3 py-0.5 text-center text-[#15803d] opacity-80">
              <p className="text-xl font-bold tracking-[0.2em]">PAID</p>
              <p className="text-[8px] font-bold tracking-widest">{day(receipt.paidDate).toUpperCase()}</p>
            </div>
            <div className="h-12 border-b border-[#16181d]" />
            <p className="mt-1 text-xs text-[#6b7280]">Received by / Authorised signatory</p>
            <p className="text-xs font-semibold">{company.legalName}</p>
          </div>
          <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-full border border-dashed border-[#c9cdd2] text-center text-[10px] text-[#6b7280] sm:flex">
            Company
            <br />
            stamp
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-[#6b7280]">
          This is a computer-generated receipt and is valid without a signature. Please keep it for your records.
        </p>

        <footer className="mt-6 border-t border-[#E37016] pt-3 text-[11px] text-[#6b7280]">
          <p className="font-semibold text-[#16181d]">{company.legalName}</p>
          <p>{company.address}</p>
          <p>
            {[company.phone && `Tel ${company.phone}`, company.email, company.website].filter(Boolean).join(" · ")}
            {company.vatRegistered && company.trn ? ` · TRN ${formatTrn(company.trn)}` : ""}
          </p>
        </footer>
      </article>
    </div>
  );
}
