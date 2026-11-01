"use client";
import { CheckCircle, Clock, CreditCard, HourglassMedium, WarningCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { type CSSProperties, useState } from "react";
import { plural, shortDate, wholeNumber } from "@/components/dashboard/format";
import type { ArrearsBucketKey, DashboardStats, RecentPaymentItem, UpcomingExpiration } from "@/components/dashboard/types";
import { DashCard } from "@/components/ui/dash-card";
import { cn, formatCurrency, getInitials } from "@/lib/utils";

/** Age colours: a validated one-hue red ramp that deepens with age (neutral for "not yet late"). */
const AGE_COLORS: Record<ArrearsBucketKey, string> = {
  current: "var(--viz-age-current)",
  d1_30: "var(--viz-age-1)",
  d31_60: "var(--viz-age-2)",
  d61_90: "var(--viz-age-3)",
  d90_plus: "var(--viz-age-4)",
};

type PanelTab = "collections" | "expiring" | "recent";

/** Activity and Operations Panel: collections aging, upcoming lease expirations, and recent payments. */
export function CollectionsPanel({
  index,
  summary,
  upcomingExpirations = [],
  recentPayments = [],
}: {
  index: number;
  summary: DashboardStats["arrearsSummary"];
  upcomingExpirations?: UpcomingExpiration[];
  recentPayments?: RecentPaymentItem[];
}) {
  const [activeTab, setActiveTab] = useState<PanelTab>("collections");

  const late = summary.buckets.filter((bucket) => bucket.key !== "current");
  const lateTotal = late.reduce((sum, bucket) => sum + bucket.amount, 0);
  const notYetLate = summary.buckets.find((bucket) => bucket.key === "current");
  const owing = late.filter((bucket) => bucket.amount > 0);
  const tenants = summary.topTenants.slice(0, 3);

  const tabButtonClass = (active: boolean) =>
    cn(
      "h-7 rounded-[7px] px-2.5 text-[12px] transition-colors",
      active
        ? "bg-[var(--dash-card)] font-semibold text-zinc-950 shadow-[0_1px_2px_rgb(16_24_20/0.1)] dark:bg-white/10 dark:text-zinc-50"
        : "font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
    );

  return (
    <DashCard className="dash-enter flex w-full min-w-0 flex-col gap-4 p-5" style={{ "--i": index } as CSSProperties}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
          {activeTab === "collections" ? "Collections" : activeTab === "expiring" ? "Expiring Leases" : "Recent Payments"}
        </h2>
        <div className="flex gap-0.5 rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--surface-sunken)] p-[2px]">
          <button
            type="button"
            className={tabButtonClass(activeTab === "collections")}
            onClick={() => setActiveTab("collections")}
          >
            Arrears
          </button>
          <button
            type="button"
            className={tabButtonClass(activeTab === "expiring")}
            onClick={() => setActiveTab("expiring")}
          >
            Expiring {upcomingExpirations.length > 0 && `(${upcomingExpirations.length})`}
          </button>
          <button
            type="button"
            className={tabButtonClass(activeTab === "recent")}
            onClick={() => setActiveTab("recent")}
          >
            Recent
          </button>
        </div>
      </div>

      {activeTab === "collections" && (
        <>
          {lateTotal === 0 ? (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle className="h-5 w-5 shrink-0" weight="fill" />
              Nothing is past due.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-2xl font-bold tracking-[-0.02em] tabular-nums text-zinc-950 dark:text-zinc-50">
                  AED {wholeNumber(lateTotal)}
                </span>
                <span className="text-[13px] text-zinc-600 dark:text-zinc-400">past due</span>
              </p>
              <div
                role="img"
                aria-label={`Past due by age: ${owing.map((bucket) => `${bucket.label} ${formatCurrency(bucket.amount)}`).join(", ")}`}
                className="flex h-2.5 w-full gap-[3px] overflow-hidden rounded-full"
              >
                {owing.map((bucket, bucketIndex) => (
                  <span
                    key={bucket.key}
                    title={`${bucket.label}: ${formatCurrency(bucket.amount)}`}
                    className="dash-grow-x h-full first:rounded-l-full last:rounded-r-full"
                    style={{ flexGrow: bucket.amount, flexBasis: 0, background: AGE_COLORS[bucket.key], "--i": bucketIndex } as CSSProperties}
                  />
                ))}
              </div>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px] text-zinc-700 dark:text-zinc-300">
                {late.map((bucket) => (
                  <li key={bucket.key} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: AGE_COLORS[bucket.key] }} />
                    {bucket.label}
                    <strong className="ml-auto font-semibold tabular-nums text-zinc-950 dark:text-zinc-100">{wholeNumber(bucket.amount)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {notYetLate && notYetLate.amount > 0 && (
            <p className="text-[12.5px] text-zinc-600 dark:text-zinc-400">
              Also AED {wholeNumber(notYetLate.amount)} owed on bills that are not late yet.
            </p>
          )}

          {tenants.length > 0 && (
            <div className="border-t border-[var(--dash-card-border)] pt-3">
              <h3 className="mb-1 text-[11px] font-bold uppercase tracking-[0.07em] text-zinc-600 dark:text-zinc-400">Most overdue</h3>
              <ul>
                {tenants.map((tenant) => (
                  <li key={tenant.tenantId}>
                    <Link
                      href={`/tenants/${tenant.tenantId}`}
                      className="-mx-2 flex items-center gap-3 rounded-[10px] px-2 py-2 transition-colors hover:bg-zinc-50 dark:hover:bg-white/5"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[var(--surface-sunken)] text-xs font-bold text-zinc-800 dark:text-zinc-100">
                        {getInitials(tenant.tenantName)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">{tenant.tenantName}</span>
                        <span className="block text-[12.5px] text-red-700 dark:text-red-300">
                          {tenant.oldestDaysOverdue > 0 ? `${plural(tenant.oldestDaysOverdue, "day")} overdue` : "Not yet late"}
                        </span>
                      </span>
                      <span className="shrink-0 font-display text-sm font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                        AED {wholeNumber(tenant.amount)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href={summary.totalCount > 0 ? "/payments?status=OVERDUE" : "/collections"}
            className="mt-auto flex h-10 items-center justify-center rounded-[10px] border border-[#dadddb] bg-[var(--surface-sunken)] text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/5"
          >
            Review overdue
          </Link>
        </>
      )}

      {activeTab === "expiring" && (
        <>
          {upcomingExpirations.length === 0 ? (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle className="h-5 w-5 shrink-0" weight="fill" />
              No leases expiring in the next 60 days.
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {upcomingExpirations.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/leases/${item.id}`}
                    className="-mx-2 flex items-center gap-3 rounded-[10px] p-2 transition-colors hover:bg-zinc-50 dark:hover:bg-white/5"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      <HourglassMedium className="h-5 w-5" weight="bold" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">{item.tenantName}</span>
                      <span className="block truncate text-[12px] text-zinc-500 dark:text-zinc-400">
                        {item.propertyName} · Unit {item.unitNumber}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                        {item.daysRemaining}d left
                      </span>
                      <span className="block font-display text-[12px] font-bold text-zinc-800 dark:text-zinc-200">
                        AED {wholeNumber(item.rentAmount)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/leases?status=EXPIRING_SOON"
            className="mt-auto flex h-10 items-center justify-center rounded-[10px] border border-[#dadddb] bg-[var(--surface-sunken)] text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/5"
          >
            Review all leases
          </Link>
        </>
      )}

      {activeTab === "recent" && (
        <>
          {recentPayments.length === 0 ? (
            <div className="flex items-center gap-3 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-600 dark:bg-white/5 dark:text-zinc-400">
              <CreditCard className="h-5 w-5 shrink-0" weight="duotone" />
              No recent payments recorded.
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {recentPayments.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/payments/${item.id}`}
                    className="-mx-2 flex items-center gap-3 rounded-[10px] p-2 transition-colors hover:bg-zinc-50 dark:hover:bg-white/5"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                      <CheckCircle className="h-5 w-5" weight="fill" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">{item.tenantName}</span>
                      <span className="block truncate text-[12px] text-zinc-500 dark:text-zinc-400">
                        {item.propertyName} · Unit {item.unitNumber} {item.method && `· ${item.method}`}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block font-display text-[13px] font-bold text-emerald-700 dark:text-emerald-400">
                        +AED {wholeNumber(item.amount)}
                      </span>
                      {item.paidDate && (
                        <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                          {shortDate(item.paidDate)}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/payments"
            className="mt-auto flex h-10 items-center justify-center rounded-[10px] border border-[#dadddb] bg-[var(--surface-sunken)] text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/5"
          >
            View all payments
          </Link>
        </>
      )}
    </DashCard>
  );
}
