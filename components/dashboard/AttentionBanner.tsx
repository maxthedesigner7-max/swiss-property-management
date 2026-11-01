"use client";
import { ArrowRight, CheckCircle, HourglassMedium, HouseLine, WarningCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { plural, wholeNumber } from "@/components/dashboard/format";
import type { DashboardStats } from "@/components/dashboard/types";

export function AttentionBanner({ stats }: { stats: DashboardStats }) {
  const { overduePaymentsCount, overdueAmount, leasesEndingSoon, vacantUnits, overdueTenantCount } = stats;
  const hasIssues = overduePaymentsCount > 0 || leasesEndingSoon > 0;

  if (!hasIssues && vacantUnits === 0) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Attention items"
      className="dash-enter flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--dash-card-border)] bg-[var(--surface-sunken)] px-4 py-3 shadow-xs"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
          <span className="relative flex h-2 w-2">
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full ${
                overduePaymentsCount > 0 ? "bg-red-400 opacity-75" : "bg-amber-400 opacity-75"
              }`}
            />
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                overduePaymentsCount > 0 ? "bg-red-500" : "bg-amber-500"
              }`}
            />
          </span>
          Action needed
        </span>

        {overduePaymentsCount > 0 && (
          <Link
            href="/collections"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
          >
            <WarningCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" weight="fill" />
            <span>
              <strong>AED {wholeNumber(overdueAmount)}</strong> past due ({plural(overduePaymentsCount, "bill")} · {plural(overdueTenantCount, "tenant")})
            </span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}

        {leasesEndingSoon > 0 && (
          <Link
            href="/leases?status=EXPIRING_SOON"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
          >
            <HourglassMedium className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" weight="bold" />
            <span>
              <strong>{plural(leasesEndingSoon, "lease")}</strong> expiring in the next 30 days
            </span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}

        {vacantUnits > 0 && (
          <Link
            href="/properties"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            <HouseLine className="h-4 w-4 shrink-0 text-zinc-500" weight="bold" />
            <span>
              <strong>{plural(vacantUnits, "unit")}</strong> vacant ready for occupancy
            </span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Link
          href="/collections"
          className="rounded-[7px] border border-[var(--dash-card-border)] bg-[var(--dash-card)] px-2.5 py-1 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10"
        >
          Open collections
        </Link>
      </div>
    </div>
  );
}
