"use client";
// Reconstructed from the production build (module 614642).
import { CaretRight, House } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
const i = {
  tenants: "Tenants",
  payments: "Payments",
  leases: "Leases",
  "lease-templates": "Lease Templates",
  applications: "Applications",
  properties: "Properties",
  units: "Units",
  maintenance: "Maintenance",
  "work-orders": "Work Orders",
  inspections: "Inspections",
  vendors: "Vendors",
  accounting: "Accounting",
  payments2: "Payments",
  billing: "Billing",
  cheques: "Cheques",
  "deposit-refunds": "Deposit Refunds",
  "bank-reconciliation": "Bank Reconciliation",
  reports: "Reports",
  audit: "Audit Log",
  users: "Users",
  account: "Account",
  calendar: "Calendar",
  messages: "Messages",
  ejari: "Ejari",
  contracts: "Contracts",
  "email-templates": "Email Templates",
  parking: "Parking",
  utilities: "Utilities",
  booking: "Booking.com",
  airbnb: "Airbnb",
  new: "New",
  edit: "Edit",
  import: "Import",
};
// Breadcrumb levels that are real pages; others (e.g. /units, /billing) are shown as text.
const LINKABLE_SECTIONS = new Set([
  "/calendar", "/messages", "/properties", "/tenants", "/leases", "/contracts", "/payments",
  "/collections", "/accounting", "/reports", "/audit", "/users", "/account",
]);
const isLinkable = (href: string) =>
  href === "/" || LINKABLE_SECTIONS.has(href) || /^\/(properties|tenants|leases|payments|messages|units)\/[^/]+$/.test(href);

function CC({ className }) {
  const d = (function (e) {
    const a = e.split("/").filter(Boolean);
    const t = [{ label: "Dashboard", href: "/" }];
    let l = "";
    for (let e = 0; e < a.length; e++) {
      const n = a[e];
      l += `/${n}`;
      if (/^[a-z0-9]{20,}$/i.test(n) || /^[0-9a-f-]{36}$/i.test(n)) {
        t.push({ label: "Details", href: l });
      } else {
        t.push({
          label: i[n] ?? n.charAt(0).toUpperCase() + n.slice(1).replace(/-/g, " "),
          href: l,
        });
      }
    }
    return t;
  })(usePathname());
  return d.length <= 1 ? null : (
    <nav aria-label="Breadcrumb" className={cn("flex items-center gap-1 text-xs", className)}>
      {d.map((e, l) => {
        const s = l === d.length - 1;
        return (
          <span key={e.href} className="flex items-center gap-1">
            {l > 0 && <CaretRight className="w-3 h-3 text-zinc-300 dark:text-zinc-600 flex-shrink-0" />}
            {l === 0 ? (
              <Link
                href="/"
                aria-label="Dashboard"
                className="text-zinc-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <House className="w-3 h-3" />
              </Link>
            ) : s || !isLinkable(e.href) ? (
              <span
                aria-current={s ? "page" : undefined}
                className={cn(
                  "truncate",
                  s ? "text-zinc-700 dark:text-zinc-300 font-medium max-w-[160px]" : "text-zinc-500 dark:text-zinc-400 max-w-[120px]",
                )}
              >
                {e.label}
              </span>
            ) : (
              <Link
                href={e.href}
                className="text-zinc-400 dark:text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate max-w-[120px]"
              >
                {e.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
export function TopBar({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <header className="shrink-0 px-4 pb-1 pt-5 md:px-6 md:pt-6">
      <CC className="mb-2" />
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
