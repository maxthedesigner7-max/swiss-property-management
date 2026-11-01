"use client";
import { ArrowUp, CheckCircle, HourglassMedium, HouseLine, Wallet, WarningCircle } from "@phosphor-icons/react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { percentOf, plural, shortMonth, wholeNumber } from "@/components/dashboard/format";
import { Pill } from "@/components/dashboard/Pill";
import type { DashboardStats } from "@/components/dashboard/types";
import { AnimatedNumber } from "@/components/ui/animated-number";

const FIGURE = "font-display text-[34px] font-bold leading-[1.15] tracking-[-0.02em] tabular-nums text-zinc-950 dark:text-zinc-50";
const CURRENCY = "mr-1.5 align-[0.15em] text-lg font-semibold tracking-normal text-zinc-600 dark:text-zinc-400";
const SUB = "text-[13.5px] text-zinc-600 dark:text-zinc-400";

/**
 * A key-figure card: an icon chip in the orange tint and the label, the figure, status pills and one
 * line of context. The whole card opens the page behind the figure.
 */
function KpiCard({
  index,
  href,
  icon,
  label,
  aside,
  children,
}: {
  index: number;
  href: string;
  icon: ReactNode;
  label: string;
  aside?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="dash-card dash-enter lift relative flex min-w-0 flex-col gap-3 overflow-hidden p-5"
      style={{ "--i": index } as CSSProperties}
    >
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-5 -right-4 text-brand-fill opacity-[0.07] [&_svg]:h-28 [&_svg]:w-28">
        {icon}
      </span>
      <div className="relative flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand-soft text-brand-fill [&_svg]:h-5 [&_svg]:w-5">
          {icon}
        </span>
        <h2 className="truncate text-[15px] font-semibold text-zinc-950 dark:text-zinc-50">{label}</h2>
        {aside && <span className="ml-auto shrink-0 text-[12.5px] text-zinc-600 dark:text-zinc-400">{aside}</span>}
      </div>
      {children}
    </Link>
  );
}

/** Rent billed this month (by due date) and how much of it has been paid. */
export function RentTile({ index, stats }: { index: number; stats: DashboardStats }) {
  const month = stats.monthlyRevenue[stats.monthlyRevenue.length - 1] ?? { month: "", collected: 0, expected: 0 };
  const share = percentOf(month.collected, month.expected);
  return (
    <KpiCard index={index} href="/payments" icon={<Wallet />} label="Rent collected" aside={shortMonth(month.month)}>
      <p className={FIGURE}>
        <span className={CURRENCY}>AED</span>
        <AnimatedNumber value={month.collected} format={wholeNumber} />
      </p>
      <div className="flex flex-wrap gap-1.5">
        {month.expected > 0 ? (
          <Pill tone={share >= 80 ? "good" : "neutral"} icon={share >= 80 ? <ArrowUp weight="bold" /> : undefined}>
            {share}% collected
          </Pill>
        ) : (
          <Pill tone="neutral">No bills this month</Pill>
        )}
      </div>
      <p className={SUB}>{month.expected > 0 ? `of AED ${wholeNumber(month.expected)} billed this month` : "Bills appear once leases generate them"}</p>
    </KpiCard>
  );
}

export function OccupancyTile({ index, stats }: { index: number; stats: DashboardStats }) {
  const { occupancyRate, occupiedUnits, vacantUnits, maintenanceUnits, totalUnits, totalProperties } = stats;
  return (
    <KpiCard index={index} href="/properties" icon={<HouseLine />} label="Occupancy">
      <p className={FIGURE}>
        <AnimatedNumber value={occupancyRate} format={(value) => `${Math.round(value)}%`} />
      </p>
      <div className="flex flex-wrap gap-1.5">
        <Pill tone="good">{occupiedUnits} occupied</Pill>
        <Pill tone="neutral">{vacantUnits} vacant</Pill>
        {maintenanceUnits > 0 && <Pill tone="warning">{maintenanceUnits} maintenance</Pill>}
      </div>
      {totalUnits > 0 && (
        <div
          className="flex h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10"
          title={`${occupiedUnits} occupied, ${vacantUnits} vacant, ${maintenanceUnits} maintenance`}
        >
          <div style={{ width: `${(occupiedUnits / totalUnits) * 100}%` }} className="bg-emerald-500" />
          <div style={{ width: `${(vacantUnits / totalUnits) * 100}%` }} className="bg-zinc-300 dark:bg-zinc-600" />
          {maintenanceUnits > 0 && (
            <div style={{ width: `${(maintenanceUnits / totalUnits) * 100}%` }} className="bg-amber-500" />
          )}
        </div>
      )}
      <p className={SUB}>
        {plural(totalUnits, "unit")} across {plural(totalProperties, "property", "properties")}
      </p>
    </KpiCard>
  );
}

export function OverdueTile({ index, stats }: { index: number; stats: DashboardStats }) {
  const { overdueAmount, overduePaymentsCount, overdueTenantCount } = stats;
  const oldest = [...stats.arrearsSummary.buckets].reverse().find((bucket) => bucket.key !== "current" && bucket.amount > 0);
  return (
    <KpiCard index={index} href={overduePaymentsCount > 0 ? "/payments?status=OVERDUE" : "/payments"} icon={<WarningCircle />} label="Overdue rent">
      <p className={FIGURE}>
        <span className={CURRENCY}>AED</span>
        <AnimatedNumber value={overdueAmount} format={wholeNumber} />
      </p>
      <div className="flex flex-wrap gap-1.5">
        {overduePaymentsCount > 0 ? (
          <>
            <Pill tone="critical">{plural(overduePaymentsCount, "bill")} past due</Pill>
            {oldest && <Pill tone="neutral">Oldest {oldest.label}</Pill>}
          </>
        ) : (
          <Pill tone="good" icon={<CheckCircle weight="fill" />}>
            All paid up
          </Pill>
        )}
      </div>
      <p className={SUB}>{overduePaymentsCount > 0 ? `across ${plural(overdueTenantCount, "tenant")}` : "Nothing is past due"}</p>
    </KpiCard>
  );
}

/** Active leases ending within the next 30 days. */
export function ExpiringTile({ index, stats }: { index: number; stats: DashboardStats }) {
  const count = stats.leasesEndingSoon;
  return (
    <KpiCard index={index} href={count > 0 ? "/leases?status=EXPIRING_SOON" : "/leases"} icon={<HourglassMedium />} label="Expiring leases">
      <p className={FIGURE}>
        <AnimatedNumber value={count} format={(value) => String(Math.round(value))} />
      </p>
      <div className="flex flex-wrap gap-1.5">
        <Pill tone={count > 0 ? "warning" : "neutral"}>Next 30 days</Pill>
      </div>
      <p className={SUB}>
        {plural(stats.activeLeaseCount, "active lease")} · {stats.openEndedLeaseCount} open-ended
      </p>
    </KpiCard>
  );
}
