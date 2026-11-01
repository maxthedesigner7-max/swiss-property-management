"use client";
import { CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWorkspaceName } from "@/components/layout/WorkspaceContext";
import { cn } from "@/lib/utils";

const SECTION_LABELS: Record<string, string> = {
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
  collections: "Collections",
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

function crumbsFor(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: { label: string; href: string }[] = [];
  let href = "";
  for (const segment of segments) {
    href += `/${segment}`;
    const isId = /^[a-z0-9]{20,}$/i.test(segment) || /^[0-9a-f-]{36}$/i.test(segment);
    crumbs.push({
      label: isId ? "Details" : (SECTION_LABELS[segment] ?? segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ")),
      href: href,
    });
  }
  return crumbs.length ? crumbs : [{ label: "Dashboard", href: "/" }];
}

/** "Swiss Properties › Payments › Details": the workspace first (links to the dashboard). */
export function Breadcrumbs({ className }: { className?: string }) {
  const workspace = useWorkspaceName();
  const crumbs = crumbsFor(usePathname());
  return (
    <nav aria-label="Breadcrumb" className={cn("flex min-w-0 items-center gap-1.5 text-[13px]", className)}>
      <Link href="/" className="shrink-0 text-zinc-600 transition-colors hover:text-brand-ink dark:text-zinc-400">
        {workspace}
      </Link>
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        return (
          <span key={crumb.href} className="flex min-w-0 items-center gap-1.5">
            <CaretRight className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-600" aria-hidden="true" />
            {last || !isLinkable(crumb.href) ? (
              <span
                aria-current={last ? "page" : undefined}
                className={cn("truncate", last ? "max-w-[200px] font-semibold text-zinc-950 dark:text-zinc-100" : "max-w-[140px] text-zinc-600 dark:text-zinc-400")}
              >
                {crumb.label}
              </span>
            ) : (
              <Link href={crumb.href} className="max-w-[140px] truncate text-zinc-600 transition-colors hover:text-brand-ink dark:text-zinc-400">
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

/** A page's title area: breadcrumbs, title, optional subtitle and actions. */
export function TopBar({
  title,
  subtitle,
  actions,
  className,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("shrink-0 px-4 pb-1 pt-5 md:px-6 md:pt-7", className)}>
      <Breadcrumbs className="mb-2" />
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-zinc-950 sm:text-[28px] sm:leading-tight dark:text-zinc-50">{title}</h1>
          {subtitle && <p className="mt-1.5 text-[14.5px] text-zinc-600 dark:text-zinc-400">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </header>
  );
}
