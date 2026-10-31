"use client";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { DashCard } from "@/components/dashboard/DashCard";
import { percentOf, plural, wholeNumber } from "@/components/dashboard/format";
import type { ArrearsBucketKey, DashboardStats } from "@/components/dashboard/types";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn, formatCurrency, formatCurrencyCompact, getInitials } from "@/lib/utils";

/** Age colours: neutral for "not yet late", then a validated one-hue red ramp that deepens with age. */
const AGE_COLORS: Record<ArrearsBucketKey, string> = {
  current: "var(--viz-age-current)",
  d1_30: "var(--viz-age-1)",
  d31_60: "var(--viz-age-2)",
  d61_90: "var(--viz-age-3)",
  d90_plus: "var(--viz-age-4)",
};

/** Same thresholds as lib/arrears bucketArrears. */
function bucketForDays(days: number): ArrearsBucketKey {
  return days <= 0 ? "current" : days <= 30 ? "d1_30" : days <= 60 ? "d31_60" : days <= 90 ? "d61_90" : "d90_plus";
}

export function CollectionsPanel({ index, summary }: { index: number; summary: DashboardStats["arrearsSummary"] }) {
  const total = summary.buckets.reduce((sum, bucket) => sum + bucket.amount, 0);
  const owing = summary.buckets.filter((bucket) => bucket.amount > 0);
  const largestDebt = Math.max(1, ...summary.topTenants.map((tenant) => tenant.amount));
  return (
    <DashCard className="dash-enter p-5 sm:p-6" style={{ "--i": index } as CSSProperties}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Collections</h2>
          <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">Unpaid rent by how late it is</p>
        </div>
        <Link
          href="/collections"
          className="group inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
        >
          Open collections
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {summary.totalCount === 0 ? (
        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircle className="h-5 w-5 shrink-0" weight="fill" />
          No outstanding balances. Every bill is paid.
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <AnimatedNumber
                value={summary.totalOutstanding}
                format={(value) => `AED ${wholeNumber(value)}`}
                className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
              />
              <span className="text-sm text-zinc-500 dark:text-zinc-400">outstanding on {plural(summary.totalCount, "bill")}</span>
            </div>
            <div
              className="mt-4 flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full"
              role="img"
              aria-label={owing.map((bucket) => `${bucket.label}: ${formatCurrency(bucket.amount)}`).join(", ")}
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
            <ul className="mt-4 divide-y divide-[var(--dash-card-border)]">
              {summary.buckets.map((bucket) => (
                <li key={bucket.key} className={cn("flex items-center gap-3 py-2.5 text-sm", bucket.amount === 0 && "opacity-45")}>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: AGE_COLORS[bucket.key] }} />
                  <span className="min-w-0 flex-1 text-zinc-700 dark:text-zinc-200">
                    {bucket.key === "current" ? "Not yet late" : `${bucket.label} late`}
                  </span>
                  <span className="hidden text-zinc-500 tabular-nums sm:inline dark:text-zinc-400">{plural(bucket.count, "bill")}</span>
                  <span className="w-28 text-right font-medium tabular-nums text-zinc-900 dark:text-zinc-100">{formatCurrency(bucket.amount)}</span>
                  <span className="w-10 text-right text-xs tabular-nums text-zinc-400">{percentOf(bucket.amount, total)}%</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Most overdue tenants</h3>
            <ul className="mt-3 space-y-1">
              {summary.topTenants.map((tenant, tenantIndex) => (
                <li key={tenant.tenantId}>
                  <Link
                    href={`/tenants/${tenant.tenantId}`}
                    className="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-zinc-50 dark:hover:bg-white/5"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-zinc-100 to-zinc-200 text-xs font-semibold text-zinc-700 ring-1 ring-black/5 dark:from-zinc-700 dark:to-zinc-800 dark:text-zinc-100 dark:ring-white/10">
                      {getInitials(tenant.tenantName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-zinc-900 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                          {tenant.tenantName}
                        </span>
                        <span className="shrink-0 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                          {formatCurrencyCompact(tenant.amount)}
                        </span>
                      </span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--viz-grid)]">
                        <span
                          className="dash-grow-x block h-full rounded-full"
                          style={{
                            width: `${(tenant.amount / largestDebt) * 100}%`,
                            background: AGE_COLORS[bucketForDays(tenant.oldestDaysOverdue)],
                            "--i": tenantIndex,
                          } as CSSProperties}
                        />
                      </span>
                      <span className="mt-1 block text-xs text-zinc-500 dark:text-zinc-400">
                        {plural(tenant.count, "bill")}
                        {tenant.oldestDaysOverdue > 0 ? ` · oldest ${plural(tenant.oldestDaysOverdue, "day")} late` : " · not yet late"}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </DashCard>
  );
}
