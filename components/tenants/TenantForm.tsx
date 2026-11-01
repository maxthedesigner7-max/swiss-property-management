"use client";
// Reconstructed from the production build (module 332432).
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, CircleNotch, FileText, UploadSimple, X } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
const b = [
  "Afghan",
  "Albanian",
  "Algerian",
  "American",
  "Argentinian",
  "Australian",
  "Austrian",
  "Bahraini",
  "Bangladeshi",
  "Belgian",
  "Brazilian",
  "British",
  "Bulgarian",
  "Cameroonian",
  "Canadian",
  "Chinese",
  "Colombian",
  "Croatian",
  "Czech",
  "Danish",
  "Dutch",
  "Egyptian",
  "Emirati",
  "Ethiopian",
  "Filipino",
  "Finnish",
  "French",
  "German",
  "Ghanaian",
  "Greek",
  "Hungarian",
  "Indian",
  "Indonesian",
  "Iranian",
  "Iraqi",
  "Irish",
  "Italian",
  "Jordanian",
  "Kenyan",
  "Kuwaiti",
  "Lebanese",
  "Libyan",
  "Malaysian",
  "Mexican",
  "Moroccan",
  "Nepali",
  "Nigerian",
  "Norwegian",
  "Omani",
  "Pakistani",
  "Palestinian",
  "Polish",
  "Portuguese",
  "Qatari",
  "Romanian",
  "Russian",
  "Saudi",
  "Senegalese",
  "Serbian",
  "Singaporean",
  "South African",
  "South Korean",
  "Spanish",
  "Sri Lankan",
  "Sudanese",
  "Swedish",
  "Swiss",
  "Syrian",
  "Tanzanian",
  "Thai",
  "Tunisian",
  "Turkish",
  "Ugandan",
  "Ukrainian",
  "Venezuelan",
  "Vietnamese",
  "Yemeni",
  "Zambian",
  "Zimbabwean",
];
const v = z.object({
  firstName: z.string().min(1, "First name required"),
  lastName: z.string().min(1, "Last name required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  emiratesId: z.string().optional(),
  nationality: z.string().optional(),
  emergencyContact: z.string().optional(),
  notes: z.string().optional(),
  companyName: z.string().optional(),
  billingAddress: z.string().optional(),
  trn: z
    .string()
    .optional()
    .refine((value) => !value || /^\d{15}$/.test(value.replace(/[\s-]/g, "")), "A TRN has 15 digits"),
});
export function TenantForm({ tenant }) {
  const l = useRouter();
  const j = !!tenant;
  const y = useRef(null);
  const [N, w] = useState(false);
  const [k, C] = useState(tenant?.emiratesIdCopy ?? null);
  const [_z, E] = useState(null);
  const [A, V] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(v),
    defaultValues: tenant
      ? {
          firstName: tenant.firstName,
          lastName: tenant.lastName,
          email: tenant.email ?? "",
          phone: tenant.phone ?? "",
          emiratesId: tenant?.emiratesId ?? "",
          nationality: tenant?.nationality ?? "",
          emergencyContact: tenant.emergencyContact ?? "",
          notes: tenant.notes ?? "",
          companyName: tenant.companyName ?? "",
          billingAddress: tenant.billingAddress ?? "",
          trn: tenant.trn ?? "",
        }
      : {},
  });
  async function F(e) {
    const a = e.target.files?.[0];
    if (a) {
      V("");
      w(true);
      try {
        const e = new FormData();
        e.append("file", a);
        const t = await fetch("/api/upload", { method: "POST", body: e });
        const n = await t.json();
        if (!t.ok) {
          throw Error(n.error ?? "Upload failed");
        }
        C(n.url);
        E(a.name);
      } catch (e) {
        V(e instanceof Error ? e.message : "Upload failed");
      } finally {
        w(false);
        if (y.current) {
          y.current.value = "";
        }
      }
    }
  }
  const R = async (a) => {
    const t = j ? `/api/tenants/${tenant.id}` : "/api/tenants";
    const n = await fetch(t, {
      method: j ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...a,
        email: a.email || null,
        phone: a.phone || null,
        dateOfBirth: a.dateOfBirth || null,
        emiratesId: a.emiratesId || null,
        nationality: a.nationality || null,
        emiratesIdCopy: k || null,
        emergencyContact: a.emergencyContact || null,
        companyName: a.companyName?.trim() || null,
        billingAddress: a.billingAddress?.trim() || null,
        trn: a.trn?.trim() || null,
      }),
    });
    if (n.ok) {
      const e = await n.json();
      l.push(`/tenants/${e.id}`);
      l.refresh();
    }
  };
  const L = k?.split("/").pop();
  return (
    <div className="flex-1 p-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>{j ? "Edit Tenant" : "New Tenant"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(R)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tenant-form-firstName">First Name *</Label>
                <Input id="tenant-form-firstName" placeholder="Ahmed" {...register("firstName")} />
                {errors.firstName && (
                  <p className="text-xs text-red-500">{errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="tenant-form-lastName">Last Name *</Label>
                <Input id="tenant-form-lastName" placeholder="Al Mansoori" {...register("lastName")} />
                {errors.lastName && (
                  <p className="text-xs text-red-500">{errors.lastName.message}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tenant-form-email">Email</Label>
                <Input id="tenant-form-email" type="email" placeholder="ahmed@email.com" {...register("email")} />
                {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="tenant-form-phone">Phone</Label>
                <Input id="tenant-form-phone" placeholder="+971 50 123 4567" {...register("phone")} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tenant-form-dateOfBirth">Date of Birth</Label>
                <Input id="tenant-form-dateOfBirth" type="date" {...register("dateOfBirth")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tenant-form-nationality">Nationality</Label>
                <select id="tenant-form-nationality"
                  {...register("nationality")}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
                >
                  <option value="">Select nationality…</option>
                  {b.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tenant-form-emiratesId">Emirates ID No</Label>
                <Input id="tenant-form-emiratesId" placeholder="784-XXXX-XXXXXXX-X" {...register("emiratesId")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tenant-form-emirates-id-copy">Emirates ID Copy</Label>
                <input id="tenant-form-emirates-id-copy"
                  ref={y}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={F}
                />
                {k ? (
                  <div className="flex items-center gap-2 rounded-md border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" weight="fill" />
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 truncate flex-1">
                      {_z ?? L ?? "Uploaded"}
                    </span>
                    <button aria-label="Remove Emirates ID copy"
                      type="button"
                      onClick={() => {
                        C(null);
                        E(null);
                      }}
                      className="text-emerald-500 hover:text-red-500 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => y.current?.click()}
                    disabled={N}
                    className={cn(
                      "w-full flex items-center gap-2 rounded-md border border-dashed border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400 hover:border-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors",
                      N && "opacity-60 cursor-not-allowed",
                    )}
                  >
                    {N ? (
                      <>
                        <CircleNotch className="w-4 h-4 animate-spin" />
                        {" Uploading…"}
                      </>
                    ) : (
                      <>
                        <UploadSimple className="w-4 h-4" />
                        {" Upload PDF or image"}
                      </>
                    )}
                  </button>
                )}
                {A && <p className="text-xs text-red-500">{A}</p>}
                {k && (
                  <a
                    href={k}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-brand-600 hover:underline"
                  >
                    <FileText className="w-3 h-3" />
                    {" View uploaded file"}
                  </a>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tenant-form-emergencyContact">Emergency Contact</Label>
              <Input id="tenant-form-emergencyContact" placeholder="Name and phone number" {...register("emergencyContact")} />
            </div>
            <div className="space-y-2">
              <fieldset className="space-y-3 rounded-xl border border-[var(--dash-card-border)] p-4">
                <legend className="px-1 text-sm font-medium">Billing details for tax invoices (companies)</legend>
                <p className="text-xs text-muted-foreground">
                  Fill in when the tenant is a company. Tax invoices are then addressed to the company, with its TRN
                  if it is VAT registered.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="tenant-form-companyName">Company name</Label>
                    <Input id="tenant-form-companyName" placeholder="e.g. Al Noor Trading LLC" {...register("companyName")} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tenant-form-trn">Company TRN</Label>
                    <Input id="tenant-form-trn" inputMode="numeric" placeholder="15 digits" {...register("trn")} />
                    {errors.trn && <p className="text-xs text-red-600">{String(errors.trn.message)}</p>}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tenant-form-billingAddress">Billing address</Label>
                  <Input id="tenant-form-billingAddress" placeholder="Defaults to the rented unit's address" {...register("billingAddress")} />
                </div>
              </fieldset>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tenant-form-notes">Notes</Label>
              <Textarea id="tenant-form-notes" placeholder="Additional notes..." {...register("notes")} />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <CircleNotch className="w-4 h-4 animate-spin" />
                    {" Saving…"}
                  </>
                ) : j ? (
                  "Save Changes"
                ) : (
                  "Create Tenant"
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => l.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
