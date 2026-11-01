"use client";
import { ArrowRight, Buildings, CheckCircle, Info, Receipt, SealCheck, Warning } from "@phosphor-icons/react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";

interface Settings {
  legalName: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  vatRegistered: boolean;
  trn: string | null;
  vatEffectiveDate: string | null;
  vatStandardRate: number;
  vatReturnPeriod: "MONTHLY" | "QUARTERLY";
  vatPeriodStartMonth: number;
  updatedAt?: string;
  updatedBy?: string | null;
}

interface ReviewLease {
  id: string;
  tenant: string;
  property: string;
  unit: string;
  current: string;
  suggested: string;
  reason: string;
}

const TREATMENT_SHORT: Record<string, string> = { EXEMPT: "Exempt", STANDARD: "5% standard", ZERO_RATED: "0% zero rated" };
const QUARTER_STARTS = [
  { value: 1, label: "Jan – Mar, Apr – Jun, Jul – Sep, Oct – Dec" },
  { value: 2, label: "Feb – Apr, May – Jul, Aug – Oct, Nov – Jan" },
  { value: 3, label: "Mar – May, Jun – Aug, Sep – Nov, Dec – Feb" },
];

function formatTrnInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 15);
  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7, 11), digits.slice(11)].filter(Boolean).join("-");
}

function longDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** Account > Company: company details printed on documents, and the UAE VAT registration. */
export function CompanySettingsPanel() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";
  const [saved, setSaved] = useState<Settings | null>(null);
  const [form, setForm] = useState<Settings | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<{ bills: number; leases: number; vatDelta: number } | null>(null);
  const [applying, setApplying] = useState(false);
  const [review, setReview] = useState<ReviewLease[] | null>(null);

  const loadPreview = useCallback(async () => {
    const response = await fetch("/api/vat/apply-open-bills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dryRun: true }),
    });
    setPreview(response.ok ? await response.json() : null);
  }, []);

  useEffect(() => {
    fetch("/api/settings/company")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: Settings) => {
        setSaved(data);
        setForm({ ...data, trn: data.trn ? formatTrnInput(data.trn) : "" });
      })
      .catch(() => setError("Couldn't load the company settings."));
    fetch("/api/vat/lease-review")
      .then((response) => (response.ok ? response.json() : { data: [] }))
      .then((data) => setReview(data.data ?? []))
      .catch(() => setReview([]));
  }, []);

  useEffect(() => {
    if (isAdmin && saved?.vatRegistered) {
      loadPreview().catch(() => setPreview(null));
    }
  }, [isAdmin, saved?.vatRegistered, loadPreview]);

  if (!form || !saved) {
    return (
      <Card className="p-6 text-sm text-zinc-500 dark:text-zinc-400">{error || "Loading company settings…"}</Card>
    );
  }

  const update = (patch: Partial<Settings>) => {
    setForm((current) => (current ? { ...current, ...patch } : current));
    setNotice("");
    setError("");
  };

  async function save() {
    if (!form) {
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/settings/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          trn: form.trn ? form.trn : null,
          vatEffectiveDate: form.vatEffectiveDate || null,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error ?? "Couldn't save the settings.");
      }
      setSaved(data);
      setForm({ ...data, trn: data.trn ? formatTrnInput(data.trn) : "" });
      setNotice("Saved. New documents use these details.");
      if (data.vatRegistered) {
        await loadPreview();
      }
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Couldn't save the settings.");
    } finally {
      setSaving(false);
    }
  }

  async function applyToOpenBills() {
    setApplying(true);
    try {
      const response = await fetch("/api/vat/apply-open-bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error ?? "Couldn't update the bills.");
      }
      setNotice(`Updated ${data.bills} open bill${data.bills === 1 ? "" : "s"} on ${data.leases} lease${data.leases === 1 ? "" : "s"}.`);
      await loadPreview();
    } catch (applyError) {
      setError(applyError instanceof Error ? applyError.message : "Couldn't update the bills.");
    } finally {
      setApplying(false);
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const status = !saved.vatRegistered
    ? "off"
    : saved.vatEffectiveDate && saved.vatEffectiveDate > today
      ? "scheduled"
      : "on";
  const readOnly = !isAdmin;

  return (
    <div className="space-y-5">
      {/* VAT status banner */}
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 ${
          status === "on"
            ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100"
            : status === "scheduled"
              ? "border-brand-200 bg-brand-50 text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-100"
              : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
        }`}
        role="status"
      >
        {status === "off" ? (
          <Warning className="mt-0.5 h-5 w-5 shrink-0" weight="fill" />
        ) : (
          <SealCheck className="mt-0.5 h-5 w-5 shrink-0" weight="fill" />
        )}
        <div className="text-sm">
          {status === "off" && (
            <>
              <p className="font-semibold">VAT is off — the company is not VAT registered yet</p>
              <p className="mt-0.5 opacity-90">
                No VAT is added to bills and no TRN is printed. When the FTA issues the registration, enter the TRN
                and its effective date below and switch VAT on.
              </p>
            </>
          )}
          {status === "scheduled" && (
            <>
              <p className="font-semibold">VAT starts on {longDate(saved.vatEffectiveDate!)}</p>
              <p className="mt-0.5 opacity-90">
                Bills due from that day on standard-rated leases get 5% VAT and a tax invoice.
              </p>
            </>
          )}
          {status === "on" && (
            <>
              <p className="font-semibold">VAT registered since {longDate(saved.vatEffectiveDate!)}</p>
              <p className="mt-0.5 opacity-90">
                Tax invoices are issued automatically when a bill falls due or is paid. File returns from Accounting →
                VAT.
              </p>
            </>
          )}
        </div>
      </div>

      <Card className="p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-400/20">
            <Buildings className="h-[18px] w-[18px]" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Company details</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Printed on tax invoices, receipts, contracts and reports. Use the legal name exactly as on the trade
              licence and the VAT certificate.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="company-legal-name">Legal name</Label>
            <Input id="company-legal-name" value={form.legalName} disabled={readOnly} onChange={(event) => update({ legalName: event.target.value })} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="company-address">Address</Label>
            <Input id="company-address" value={form.address} disabled={readOnly} onChange={(event) => update({ address: event.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="company-phone">Phone</Label>
            <Input id="company-phone" value={form.phone} disabled={readOnly} onChange={(event) => update({ phone: event.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="company-email">Email</Label>
            <Input id="company-email" type="email" value={form.email} disabled={readOnly} onChange={(event) => update({ email: event.target.value })} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="company-website">Website</Label>
            <Input id="company-website" value={form.website} disabled={readOnly} onChange={(event) => update({ website: event.target.value })} />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-400/20">
            <Receipt className="h-[18px] w-[18px]" />
          </span>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">VAT registration</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              From the FTA registration certificate (EmaraTax). Standard rate {Math.round(form.vatStandardRate * 100)}%. The TRN
              covers Swiss Properties only — Swiss Homes bills never carry VAT.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--dash-card-border)] p-3">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand-600"
              checked={form.vatRegistered}
              disabled={readOnly}
              onChange={(event) => update({ vatRegistered: event.target.checked })}
            />
            <span className="text-sm">
              <span className="font-medium text-zinc-900 dark:text-zinc-100">The company is VAT registered</span>
              <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                Switch on once the TRN is issued. You can enter the TRN and date first and switch on later.
              </span>
            </span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="company-trn">Tax Registration Number (TRN)</Label>
              <Input
                id="company-trn"
                inputMode="numeric"
                placeholder="100-0000-0000-0000"
                value={form.trn ?? ""}
                disabled={readOnly}
                onChange={(event) => update({ trn: formatTrnInput(event.target.value) })}
              />
              <p className="text-xs text-zinc-500 dark:text-zinc-400">15 digits, as on the certificate.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company-vat-date">Effective date of registration</Label>
              <Input
                id="company-vat-date"
                type="date"
                value={form.vatEffectiveDate ?? ""}
                disabled={readOnly}
                onChange={(event) => update({ vatEffectiveDate: event.target.value || null })}
              />
              <p className="text-xs text-zinc-500 dark:text-zinc-400">VAT applies to bills due on or after this day.</p>
            </div>
            <div className="space-y-1.5">
              <Label>Return period</Label>
              <Select
                value={form.vatReturnPeriod}
                disabled={readOnly}
                onValueChange={(value) => update({ vatReturnPeriod: value as Settings["vatReturnPeriod"] })}
              >
                <SelectTrigger aria-label="Return period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="QUARTERLY">Quarterly</SelectItem>
                  <SelectItem value="MONTHLY">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.vatReturnPeriod === "QUARTERLY" && (
              <div className="space-y-1.5">
                <Label>Tax periods (as assigned by the FTA)</Label>
                <Select
                  value={String(form.vatPeriodStartMonth)}
                  disabled={readOnly}
                  onValueChange={(value) => update({ vatPeriodStartMonth: Number(value) })}
                >
                  <SelectTrigger aria-label="Tax periods">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {QUARTER_STARTS.map((option) => (
                      <SelectItem key={option.value} value={String(option.value)}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>
      </Card>

      {(error || notice) && (
        <p
          role={error ? "alert" : "status"}
          className={`text-sm ${error ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}
        >
          {error || notice}
        </p>
      )}
      {isAdmin ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save company & VAT settings"}
          </Button>
          {saved.updatedBy && (
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Last changed by {saved.updatedBy}</span>
          )}
        </div>
      ) : (
        <p className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Info className="h-4 w-4" /> Only admins can change these settings.
        </p>
      )}

      {isAdmin && saved.vatRegistered && preview && preview.bills > 0 && (
        <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              {preview.bills} open bill{preview.bills === 1 ? "" : "s"} on {preview.leases} lease
              {preview.leases === 1 ? "" : "s"} were created without VAT
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Bills scheduled ahead (nothing paid yet) can be re-priced now: {preview.vatDelta >= 0 ? "+" : ""}
              {formatCurrency(preview.vatDelta)} VAT in total. Paid bills are never changed.
            </p>
          </div>
          <Button onClick={applyToOpenBills} disabled={applying} className="shrink-0">
            {applying ? "Updating…" : "Add VAT to open bills"}
          </Button>
        </Card>
      )}

      <Card className="p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Lease VAT check</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Active leases whose VAT treatment differs from what the unit type suggests.
            </p>
          </div>
          {review && review.length === 0 && (
            <Badge variant="success">
              <CheckCircle className="mr-1 h-3.5 w-3.5" weight="fill" /> All match
            </Badge>
          )}
        </div>
        {review === null ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Checking leases…</p>
        ) : review.length > 0 ? (
          <ul className="divide-y divide-[var(--dash-card-border)]">
            {review.map((lease) => (
              <li key={lease.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 text-sm">
                  <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                    {lease.tenant} · {lease.property} Unit {lease.unit}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Set to <b>{TREATMENT_SHORT[lease.current]}</b>; usually <b>{TREATMENT_SHORT[lease.suggested]}</b> —{" "}
                    {lease.reason.toLowerCase()}.
                  </p>
                </div>
                <Link
                  href={`/leases/${lease.id}`}
                  className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
                >
                  Open lease <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Every active lease has the usual VAT treatment for its unit.</p>
        )}
      </Card>
    </div>
  );
}
