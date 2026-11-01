"use client";
// Reconstructed from the production build (module 72758).
import {
  Calendar,
  Check,
  Copy,
  CreditCard,
  Envelope,
  FileText,
  Globe,
  LinkSimple,
  PencilSimple,
  Phone,
  Trash,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DocumentsSection } from "@/components/documents/DocumentsSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
export function TenantDetail({ id }) {
  const u = useRouter();
  const [h, f] = useState(null);
  const [M, N] = useState(true);
  const [j, y] = useState({ open: false, message: "", onConfirm: () => {} });
  const [L, w] = useState("");
  const [C, k] = useState(false);
  const [F, z] = useState(false);
  const [I, S] = useState(null);
  const [R, D] = useState(false);
  const [T, P] = useState(null);
  // window only exists in the browser: render a relative link on the server, then the full URL once mounted.
  const [portalOrigin, setPortalOrigin] = useState("");
  useEffect(() => setPortalOrigin(window.location.origin), []);
  const O = `${portalOrigin}/portal/login`;
  const U = async (e, a) => {
    try {
      await navigator.clipboard.writeText(e);
      P(a);
      setTimeout(() => P(null), 2e3);
    } catch {}
  };
  useEffect(() => {
    fetch(`/api/tenants/${id}`)
      .then((e) => (e.ok ? e.json() : null))
      .then((e) => {
        f(e && !e.error ? e : null);
        N(false);
      })
      .catch(() => N(false));
  }, [id]);
  const B = async () => {
    y({
      open: true,
      message: "Delete this tenant?",
      onConfirm: async () => {
        await fetch(`/api/tenants/${id}`, { method: "DELETE" });
        u.push("/tenants");
      },
    });
  };
  const $ = async (a) => {
    a.preventDefault();
    k(true);
    S(null);
    z(false);
    const t = await fetch(`/api/tenants/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ portalPassword: L }),
    });
    if (t.ok) {
      z(true);
      w("");
      D(false);
      f((e) => (e ? { ...e, hasPortalAccess: true } : e));
      setTimeout(() => z(false), 4e3);
    } else {
      S((await t.json()).error ?? "Failed to save portal password");
    }
    k(false);
  };
  if (M) {
    return (
      <div className="p-6 animate-pulse">
        <div className="h-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
      </div>
    );
  }
  if (!h) {
    return <div className="p-6 text-red-500">Tenant not found.</div>;
  }
  const q = h.leases.find((e) => e.status === "ACTIVE");
  return (
    <div className="flex-1 p-4 md:p-6 space-y-6 max-w-4xl">
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="w-14 h-14 bg-brand-50 dark:bg-brand-950/40 rounded-full flex items-center justify-center text-brand-700 dark:text-brand-400 font-bold text-lg">
                {getInitials(`${h.firstName} ${h.lastName}`)}
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {h.firstName} {h.lastName}
                </h2>
                <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                  {h.email && (
                    <span className="flex items-center gap-1">
                      <Envelope className="w-4 h-4" /> {h.email}
                    </span>
                  )}
                  {h.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" /> {h.phone}
                    </span>
                  )}
                  {h.dateOfBirth && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" /> {formatDate(h.dateOfBirth)}
                    </span>
                  )}
                </div>
                {h.nationalId && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {"AHV: "}
                    {h.nationalId}
                  </p>
                )}
                {h.emergencyContact && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {"Emergency: "}
                    {h.emergencyContact}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Link href={`/tenants/${id}/edit`}>
                <Button variant="outline" size="sm">
                  <PencilSimple className="w-4 h-4" />
                  Edit
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={B} className="text-red-600">
                <Trash className="w-4 h-4" />
                Delete
              </Button>
            </div>
          </div>
          {q && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-xs text-muted-foreground mb-1">Current Unit</p>
              <Link
                href={`/properties/${q.unit.property.id}`}
                className="text-sm font-medium text-brand-600 hover:underline"
              >
                {q.unit.property.name}
                {" · Unit "}
                {q.unit.unitNumber}
              </Link>
              <span className="ml-2 text-sm text-muted-foreground">
                {"· "}
                {formatCurrency(Number(q.rentAmount))}/mo
              </span>
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            {" Leases"}
          </CardTitle>
          <Link href={`/leases/new?tenantId=${id}`}>
            <Button size="sm" variant="outline">
              + New Lease
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {h.leases.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No leases</p>
          ) : (
            <div className="space-y-3">
              {h.leases.map((e) => (
                <Link key={e.id} href={`/leases/${e.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                    <div>
                      <p className="font-medium text-sm">
                        {e.unit.property.name}
                        {" · Unit "}
                        {e.unit.unitNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(e.startDate)}
                        {" → "}
                        {e.endDate ? formatDate(e.endDate) : "Open ended"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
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
      {q && q.payments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              {" Recent Payments"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {q.payments.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <span className="text-sm text-muted-foreground">{formatDate(e.dueDate)}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{formatCurrency(Number(e.amount))}</span>
                    <StatusBadge status={e.status} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="w-4 h-4" />
            {" Portal Access"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            {h.hasPortalAccess ? (
              <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Portal access enabled
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-zinc-400 inline-block" />
                No portal access
              </span>
            )}
          </div>
          {F && (
            <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
              <p className="text-sm text-emerald-700 dark:text-emerald-400">
                Portal password saved successfully.
              </p>
            </div>
          )}
          {h.hasPortalAccess && h.email && (
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/40 p-3.5 space-y-3">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                Login details to share with the tenant
              </p>
              <div className="space-y-1">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Portal link</p>
                <div className="flex items-center gap-2">
                  <a
                    href={O}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-0 truncate text-sm text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1.5"
                  >
                    <LinkSimple className="w-3.5 h-3.5 shrink-0" />
                    {O}
                  </a>
                  <button
                    type="button"
                    onClick={() => U(O, "link")}
                    className="shrink-0 inline-flex items-center gap-1 h-7 px-2 rounded-md border border-zinc-300 dark:border-zinc-600 text-xs text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {T === "link" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {T === "link" ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Login email</p>
                <div className="flex items-center gap-2">
                  <span className="flex-1 min-w-0 truncate text-sm text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                    <Envelope className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                    {h.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => U(h.email, "email")}
                    className="shrink-0 inline-flex items-center gap-1 h-7 px-2 rounded-md border border-zinc-300 dark:border-zinc-600 text-xs text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {T === "email" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {T === "email" ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                Password: the one you set. For security it isn't stored in readable form, so it
                can't be shown here — use “Change Portal Password” to set a new one if forgotten.
              </p>
              <button
                type="button"
                onClick={() =>
                  U(
                    `Your ${window.location.hostname} tenant portal is ready.

Portal link: ${O}
Login email: ${h.email}
Password: (the one provided to you separately)

You can view your lease, payments, and submit maintenance requests there.`,
                    "all",
                  )
                }
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-brand-500 text-zinc-950 text-xs font-medium hover:bg-brand-400"
              >
                {T === "all" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {T === "all" ? "Copied message" : "Copy message to send"}
              </button>
            </div>
          )}
          {h.email ? (
            R ? (
              <form onSubmit={$} className="flex items-end gap-2">
                <div className="flex-1 space-y-1">
                  <label
                    htmlFor="portal-pw"
                    className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    New portal password
                  </label>
                  <input
                    id="portal-pw"
                    type="password"
                    value={L}
                    onChange={(e) => w(e.target.value)}
                    minLength={8}
                    required={true}
                    placeholder="Min. 8 characters"
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <button
                  type="submit"
                  disabled={C}
                  className="h-9 px-4 rounded-md bg-brand-500 text-zinc-950 text-sm font-medium hover:bg-brand-400 disabled:opacity-50"
                >
                  {C ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    D(false);
                    S(null);
                  }}
                  className="h-9 px-3 rounded-md border border-zinc-300 dark:border-zinc-600 text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => D(true)}
                className="text-sm text-brand-600 hover:underline font-medium"
              >
                {h.hasPortalAccess ? "Change Portal Password" : "Set Portal Password"}
              </button>
            )
          ) : (
            <div className="p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
              <p className="text-sm text-amber-800 dark:text-amber-400">
                This tenant has no email address. The portal login uses the tenant's email, so you
                must add one before you can grant portal access.
              </p>
              <Link
                href={`/tenants/${id}/edit`}
                className="inline-block mt-2 text-sm font-medium text-brand-600 hover:underline"
              >
                Add an email address →
              </Link>
            </div>
          )}
          {I && <p className="text-sm text-red-600">{I}</p>}
        </CardContent>
      </Card>
      <DocumentsSection tenantId={id} />
      <ConfirmDialog
        open={j.open}
        description={j.message}
        onConfirm={() => {
          y((e) => ({ ...e, open: false }));
          j.onConfirm();
        }}
        onCancel={() => y((e) => ({ ...e, open: false }))}
      />
    </div>
  );
}
