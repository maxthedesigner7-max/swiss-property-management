"use client";
import { CheckCircle } from "@phosphor-icons/react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { plural, wholeNumber } from "@/components/dashboard/format";
import type { ArrearsBucketKey, DashboardStats } from "@/components/dashboard/types";
import { DashCard } from "@/components/ui/dash-card";
import { formatCurrency, getInitials } from "@/lib/utils";

/** Age colours: a validated one-hue red ramp that deepens with age (neutral for "not yet late"). */
const AGE_COLORS: Record<ArrearsBucketKey, string> = {
  current: "var(--viz-age-current)",
  d1_30: "var(--viz-age-1)",
  d31_60: "var(--viz-age-2)",
  d61_90: "var(--viz-age-3)",
  d90_plus: "var(--viz-age-4)",
};

/** Rent past due by age, and the tenants who owe the most. */
export function CollectionsPanel({ index, summary }: { index: number; summary: DashboardStats["arrearsSummary"] }) {
  const late = summary.buckets.filter((bucket) => bucket.key !== "current");
  const lateTotal = late.reduce((sum, bucket) => sum + bucket.amount, 0);
  const notYetLate = summary.buckets.find((bucket) => bucket.key === "current");
  const owing = late.filter((bucket) => bucket.amount > 0);
  const tenants = summary.topTenants.slice(0, 3);
  return (
    <DashCard className="dash-enter flex w-full min-w-0 flex-col gap-4 p-5" style={{ "--i": index } as CSSProperties}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">Collections</h2>
        <Link href="/collections" className="text-[13px] font-semibold text-brand-ink hover:underline">
          View all
        </Link>
      </div>

      {lateTotal === 0 ? (
        <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircle className="h-5 w-5 shrink-0" weight="fill" />
          Nothing is past due.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-2xl font-bold tracking-[-0.02em] tabular-nums text-zinc-950 dark:text-zinc-50">AED {wholeNumber(lateTotal)}</span>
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
    </DashCard>
  );
}
