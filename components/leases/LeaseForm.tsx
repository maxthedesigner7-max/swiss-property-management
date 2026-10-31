"use client";
// Reconstructed from the production build (module 29054).
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleNotch } from "@phosphor-icons/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { suggestVatTreatment } from "@/lib/vat";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
const CP = z.object({
  tenantId: z.string().min(1, "Tenant required"),
  unitId: z.string().min(1, "Unit required"),
  startDate: z.string().min(1, "Start date required"),
  endDate: z.string().optional(),
  rentAmount: z.string().min(1, "Rent required"),
  depositAmount: z.string().optional(),
  depositPaid: z.boolean(),
  vatTreatment: z.enum(["EXEMPT", "STANDARD", "ZERO_RATED"]),
  installmentsPerYear: z.string(),
});
const h = [
  { value: "12", label: "12 payments/year — Monthly" },
  { value: "6", label: "6 payments/year — Every 2 months" },
  { value: "4", label: "4 payments/year — Quarterly" },
  { value: "2", label: "2 payments/year — Every 6 months" },
  { value: "1", label: "1 payment/year — Annual" },
];
export function LeaseForm() {
  let e;
  let s;
  let x;
  const g = useRouter();
  const f = useSearchParams();
  const v = f.get("tenantId") ?? "";
  const b = f.get("unitId") ?? "";
  const [j, y] = useState([]);
  const [N, E] = useState([]);
  const [A, w] = useState(null);
  const [S, C] = useState("monthly");
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(CP),
    defaultValues: {
      tenantId: v,
      unitId: b,
      depositPaid: false,
      vatTreatment: "EXEMPT",
      installmentsPerYear: "12",
    },
  });
  const D = useWatch({ control: control, name: "startDate" });
  const R = useWatch({ control: control, name: "rentAmount" });
  const V = useWatch({ control: control, name: "installmentsPerYear" });
  const selectedUnitId = useWatch({ control: control, name: "unitId" });
  const vatTreatment = useWatch({ control: control, name: "vatTreatment" });
  const [vatSuggestion, setVatSuggestion] = useState<{ treatment: string; reason: string } | null>(null);
  const [vatTouched, setVatTouched] = useState(false);
  const [vatActive, setVatActive] = useState<boolean | null>(null);
  const [outsideVat, setOutsideVat] = useState(false);
  useEffect(() => {
    fetch("/api/settings/company")
      .then((response) => (response.ok ? response.json() : null))
      .then((company) => setVatActive(Boolean(company?.vatRegistered)))
      .catch(() => setVatActive(null));
  }, []);
  // The unit's usual VAT treatment is pre-selected until staff choose one themselves.
  useEffect(() => {
    const unit = (N as { id: string; type?: string; property?: { type?: string; brand?: string } }[]).find(
      (item) => item.id === selectedUnitId,
    );
    if (!unit) {
      setVatSuggestion(null);
      setOutsideVat(false);
      return;
    }
    // Only Swiss Properties is VAT registered.
    if (unit.property?.brand && unit.property.brand !== "SWISS_PROPERTIES") {
      setOutsideVat(true);
      setVatSuggestion(null);
      setValue("vatTreatment", "EXEMPT");
      return;
    }
    setOutsideVat(false);
    const suggestion = suggestVatTreatment(unit.type as never, unit.property?.type as never);
    setVatSuggestion(suggestion);
    if (!vatTouched) {
      setValue("vatTreatment", suggestion.treatment);
    }
  }, [selectedUnitId, N, vatTouched, setValue]);
  useEffect(() => {
    if (S === "yearly" && D) {
      const e = new Date(D);
      e.setFullYear(e.getFullYear() + 1);
      e.setDate(e.getDate() - 1);
      setValue("endDate", e.toISOString().slice(0, 10));
    } else {
      if (S === "monthly") {
        setValue("endDate", "");
        setValue("installmentsPerYear", "12");
      }
    }
  }, [S, D, setValue]);
  useEffect(() => {
    Promise.all([
      fetch("/api/tenants").then((e) => e.json()),
      fetch("/api/units").then((e) => e.json()),
    ]).then(([e, t]) => {
      y(Array.isArray(e) ? e : (e?.data ?? []));
      E(t.filter((e) => e.status === "VACANT" || e.id === b));
    });
  }, [b]);
  const P = async (e) => {
    w(null);
    const t = await fetch("/api/leases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantId: e.tenantId,
        unitId: e.unitId,
        startDate: e.startDate,
        endDate: e.endDate || null,
        rentAmount: parseFloat(e.rentAmount),
        depositAmount: e.depositAmount ? parseFloat(e.depositAmount) : null,
        depositPaid: e.depositPaid,
        vatTreatment: e.vatTreatment,
        vatRate: e.vatTreatment === "STANDARD" ? 0.05 : 0,
        installmentsPerYear: parseInt(e.installmentsPerYear, 10),
      }),
    });
    if (t.ok) {
      const e = await t.json();
      g.push(`/leases/${e.id}`);
    } else {
      w((await t.json()).error || "Failed to create lease");
    }
  };
  return (
    <div className="flex-1 p-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>New Lease Agreement</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(P)} className="space-y-4">
            <div className="space-y-2">
              <Label>Tenant *</Label>
              <Select defaultValue={v} onValueChange={(e) => setValue("tenantId", e)}>
                <SelectTrigger aria-label="Tenant">
                  <SelectValue placeholder="Select tenant" />
                </SelectTrigger>
                <SelectContent>
                  {j.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.firstName} {e.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.tenantId && <p className="text-xs text-red-500">{errors.tenantId.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Unit *</Label>
              <Select defaultValue={b} onValueChange={(e) => setValue("unitId", e)}>
                <SelectTrigger aria-label="Unit">
                  <SelectValue placeholder="Select vacant unit" />
                </SelectTrigger>
                <SelectContent>
                  {N.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.property.name}
                      {" · Unit "}
                      {e.unitNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.unitId && <p className="text-xs text-red-500">{errors.unitId.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Lease Basis *</Label>
              <Select value={S} onValueChange={(e) => C(e)}>
                <SelectTrigger aria-label="Lease Basis">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly — Month-to-month (open-ended)</SelectItem>
                  <SelectItem value="yearly">Yearly — Fixed-term (1 year)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {S === "yearly" && (
              <div className="space-y-2">
                <Label>Payment Frequency</Label>
                <Select value={V} onValueChange={(e) => setValue("installmentsPerYear", e)}>
                  <SelectTrigger aria-label="Payment Frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {h.map((e) => (
                      <SelectItem key={e.value} value={e.value}>
                        {e.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {R && !isNaN(parseFloat(R)) && V && (
                  <p className="text-xs text-zinc-400">
                    {
                      ((e = parseInt(V, 10)),
                      (s = parseFloat(R) * (12 / e)),
                      (x = 12 / e),
                      `AED ${s.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} due ${e === 1 ? "once, at lease start" : `every ${x} month${x > 1 ? "s" : ""}`}`)
                    }
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lease-form-startDate">Start Date *</Label>
                <Input id="lease-form-startDate" type="date" {...register("startDate")} />
                {errors.startDate && (
                  <p className="text-xs text-red-500">{errors.startDate.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lease-form-endDate">
                  {S === "yearly"
                    ? "End Date (auto-filled)"
                    : "End Date (leave blank for open-ended)"}
                </Label>
                <Input id="lease-form-endDate"
                  type="date"
                  {...register("endDate")}
                  readOnly={S === "yearly"}
                  className={
                    S === "yearly"
                      ? "bg-zinc-50 dark:bg-zinc-900 text-zinc-500 cursor-not-allowed"
                      : ""
                  }
                />
                {S === "yearly" && (
                  <p className="text-xs text-zinc-400">Auto-set to 1 year from start date</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lease-form-rentAmount">Monthly Rent (AED) *</Label>
                <Input id="lease-form-rentAmount" type="number" step="0.01" placeholder="1800" {...register("rentAmount")} />
                {errors.rentAmount && (
                  <p className="text-xs text-red-500">{errors.rentAmount.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lease-form-depositAmount">Deposit (AED)</Label>
                <Input id="lease-form-depositAmount"
                  type="number"
                  step="0.01"
                  placeholder="3600"
                  {...register("depositAmount")}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {outsideVat ? (
              <div className="space-y-2">
                <Label>VAT</Label>
                <p className="rounded-lg border border-[var(--dash-card-border)] px-3 py-2 text-sm text-zinc-600 dark:text-zinc-300">
                  No VAT — Swiss Homes is not VAT registered.
                </p>
              </div>
              ) : (
              <div className="space-y-2">
                <Label>VAT treatment</Label>
                <Select
                  value={vatTreatment}
                  onValueChange={(value) => {
                    setVatTouched(true);
                    setValue("vatTreatment", value as "EXEMPT" | "STANDARD" | "ZERO_RATED");
                  }}
                >
                  <SelectTrigger aria-label="VAT treatment">
                    <SelectValue placeholder="Select VAT treatment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXEMPT">Exempt — residential</SelectItem>
                    <SelectItem value="STANDARD">5% — commercial / serviced</SelectItem>
                    <SelectItem value="ZERO_RATED">0% — first residential supply</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {vatSuggestion
                    ? vatSuggestion.treatment === vatTreatment
                      ? `${vatSuggestion.reason}.`
                      : `Usually ${vatSuggestion.treatment === "STANDARD" ? "5%" : "exempt"}: ${vatSuggestion.reason.toLowerCase()}.`
                    : "Rent is entered before VAT."}
                  {vatTreatment === "STANDARD" &&
                    (vatActive === false
                      ? " VAT is added to bills once the company's VAT registration is switched on."
                      : " 5% VAT is added on top of the rent.")}
                </p>
              </div>
              )}
              <div className="flex items-end pb-6">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="depositPaid"
                    {...register("depositPaid")}
                    className="rounded"
                  />
                  <Label htmlFor="depositPaid">Deposit received</Label>
                </div>
              </div>
            </div>
            {A && (
              <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900">
                <p className="text-sm text-red-600 dark:text-red-400">{A}</p>
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <CircleNotch className="w-4 h-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Lease"
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => g.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
