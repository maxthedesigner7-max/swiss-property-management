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
            {l === 0 ? (
              <House className="w-3 h-3 text-zinc-400" />
            ) : (
              <CaretRight className="w-3 h-3 text-zinc-300 dark:text-zinc-600 flex-shrink-0" />
            )}
            {s ? (
              <span className="text-zinc-700 dark:text-zinc-300 font-medium truncate max-w-[160px]">
                {e.label}
              </span>
            ) : (
              <Link
                href={e.href}
                className="text-zinc-400 dark:text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate max-w-[120px]"
              >
                {l === 0 ? null : e.label}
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
    <header className="bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-800 px-4 md:px-6 py-3 shrink-0">
      <CC className="mb-1.5" />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">{title}</h1>
          {subtitle && (
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
