"use client";
import {
  ArrowRight,
  Buildings,
  CalendarX,
  CheckCircle,
  ClockCountdown,
  HouseLine,
  Warning,
  WarningCircle,
} from "@phosphor-icons/react";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { DashCard } from "@/components/ui/dash-card";
import { percentOf, plural } from "@/components/dashboard/format";
import type { DashboardStats } from "@/components/dashboard/types";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn, formatCurrencyCompact } from "@/lib/utils";

type Tone = "blue" | "rose" | "violet" | "amber";
type Status = "good" | "warning" | "critical";

// One accent for every icon chip (no mixed colours); status colours stay on the badges.
const ACCENT_CHIP = "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20";
const TONE_CLASSES: Record<Tone, string> = { blue: ACCENT_CHIP, rose: ACCENT_CHIP, violet: ACCENT_CHIP, amber: ACCENT_CHIP };

const STATUS_CLASSES: Record<Status, string> = {
  good: "bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  warning: "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  critical: "bg-red-50 text-red-700 ring-red-600/15 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/20",
};

const STATUS_ICONS: Record<Status, ReactNode> = {
  good: <CheckCircle className="h-3.5 w-3.5" weight="fill" />,
  warning: <Warning className="h-3.5 w-3.5" weight="fill" />,
  critical: <ClockCountdown className="h-3.5 w-3.5" weight="fill" />,
};

const valueClass = "text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50";
const subClass = "mt-1 text-sm text-zinc-500 dark:text-zinc-400";

/** A status always carries an icon and a label, never colour alone. */
function StatusChip({ status, children }: { status: Status; children: ReactNode }) {
  return (
    <span
      className={cn(
        "mt-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        STATUS_CLASSES[status],
      )}
    >
      {STATUS_ICONS[status]}
      {children}
    </span>
  );
}

/**
 * A key-figure tile: icon and label, the figure, an optional status chip, and one link in the
 * footer (one line, so the footers of neighbouring tiles line up).
 */
function KpiTile({
  index,
  tone,
  icon,
  label,
  link,
  children,
}: {
  index: number;
  tone: Tone;
  icon: ReactNode;
  label: string;
  link: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <DashCard interactive className="dash-enter flex flex-col p-5" style={{ "--i": index } as CSSProperties}>
      <div className="flex items-center gap-3">
        <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", TONE_CLASSES[tone])}>
          {icon}
        </span>
        <h2 className="truncate text-sm font-medium text-zinc-500 dark:text-zinc-400">{label}</h2>
      </div>
      <div className="mt-4 flex-1">{children}</div>
      <div className="mt-4 border-t border-[var(--dash-card-border)] pt-3">
        <Link
          href={link.href}
          className="group/link inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          {link.label}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5" />
        </Link>
      </div>
    </DashCard>
  );
}

const RING_CLASSES: Record<Status, { track: string; fill: string }> = {
  good: { track: "stroke-zinc-200 dark:stroke-white/10", fill: "stroke-primary" },
  // One accent colour for the ring; the badge beside it says whether occupancy is on target.
  warning: { track: "stroke-zinc-200 dark:stroke-white/10", fill: "stroke-primary" },
  critical: { track: "stroke-zinc-200 dark:stroke-white/10", fill: "stroke-primary" },
};

/** A meter ring: the fill sweeps in after mount and carries severity; the track is the same hue, lighter. */
function OccupancyRing({ percent, status }: { percent: number; status: Status }) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(Math.max(0, Math.min(100, percent))));
    return () => cancelAnimationFrame(frame);
  }, [percent]);
  return (
    <svg viewBox="0 0 76 76" className="h-[72px] w-[72px] shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="38" cy="38" r={radius} fill="none" strokeWidth="8" className={RING_CLASSES[status].track} />
      <circle
        cx="38"
        cy="38"
        r={radius}
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        className={RING_CLASSES[status].fill}
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - shown / 100)}
        style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s" }}
      />
    </svg>
  );
}

export function OccupancyTile({ index, stats }: { index: number; stats: DashboardStats }) {
  const { occupancyRate, occupiedUnits, vacantUnits, totalUnits } = stats;
  const status: Status = occupancyRate >= 70 ? "good" : occupancyRate >= 40 ? "warning" : "critical";
  return (
    <KpiTile
      index={index}
      tone="blue"
      icon={<HouseLine className="h-5 w-5" weight="duotone" />}
      label="Occupancy"
      link={{ href: "/properties", label: vacantUnits > 0 ? `${plural(vacantUnits, "vacant unit")}` : "View properties" }}
    >
      <div className="flex items-center gap-4">
        <OccupancyRing percent={occupancyRate} status={status} />
        <div className="min-w-0">
          <AnimatedNumber value={occupancyRate} format={(value) => `${Math.round(value)}%`} className={valueClass} />
          <p className={subClass}>
            {occupiedUnits} of {plural(totalUnits, "unit")} occupied
          </p>
        </div>
      </div>
      <StatusChip status={status}>{status === "good" ? "Healthy" : "Below 70% target"}</StatusChip>
    </KpiTile>
  );
}

export function OverdueTile({ index, stats }: { index: number; stats: DashboardStats }) {
  const { overdueAmount, overduePaymentsCount } = stats;
  const oldest = [...stats.arrearsSummary.buckets].reverse().find((bucket) => bucket.key !== "current" && bucket.amount > 0);
  return (
    <KpiTile
      index={index}
      tone="rose"
      icon={<WarningCircle className="h-5 w-5" weight="duotone" />}
      label="Overdue rent"
      link={{ href: "/payments?status=OVERDUE", label: overduePaymentsCount > 0 ? "Review overdue" : "View payments" }}
    >
      <p className="flex items-baseline gap-1.5">
        <span className="text-base font-medium text-zinc-400 dark:text-zinc-500">AED</span>
        <AnimatedNumber value={overdueAmount} format={(value) => formatCurrencyCompact(value).replace("AED ", "")} className={valueClass} />
      </p>
      <p className={subClass}>{overduePaymentsCount > 0 ? `${plural(overduePaymentsCount, "payment")} past due` : "Nothing past due"}</p>
      {overduePaymentsCount > 0 ? (
        <StatusChip status="critical">{oldest ? `Oldest: ${oldest.label}` : "Past due"}</StatusChip>
      ) : (
        <StatusChip status="good">All paid up</StatusChip>
      )}
    </KpiTile>
  );
}

/** Units split by status: a thin segmented bar, with a swatch on each row instead of a separate legend. */
export function PortfolioTile({ index, stats }: { index: number; stats: DashboardStats }) {
  const { totalProperties, totalUnits, occupiedUnits, vacantUnits } = stats;
  const otherUnits = Math.max(0, totalUnits - occupiedUnits - vacantUnits);
  const parts = [
    { label: "Occupied", count: occupiedUnits, color: "var(--viz-series-1)" },
    { label: "Vacant", count: vacantUnits, color: "var(--viz-series-1-soft)" },
    { label: "Other", count: otherUnits, color: "var(--viz-age-current)" },
  ].filter((part) => part.count > 0);
  return (
    <KpiTile
      index={index}
      tone="violet"
      icon={<Buildings className="h-5 w-5" weight="duotone" />}
      label="Portfolio"
      link={{ href: "/properties", label: "View properties" }}
    >
      <p className="flex items-baseline gap-2">
        <AnimatedNumber value={totalProperties} format={(value) => String(Math.round(value))} className={valueClass} />
        <span className="text-sm text-zinc-500 dark:text-zinc-400">{totalProperties === 1 ? "property" : "properties"}</span>
      </p>
      <p className={subClass}>{plural(totalUnits, "unit")} in total</p>
      {totalUnits > 0 && (
        <>
          <div
            className="mt-3 flex h-2 w-full gap-[2px] overflow-hidden rounded-full"
            role="img"
            aria-label={parts.map((part) => `${part.label} ${part.count}`).join(", ")}
          >
            {parts.map((part, partIndex) => (
              <span
                key={part.label}
                title={`${part.label}: ${part.count} (${percentOf(part.count, totalUnits)}%)`}
                className="dash-grow-x h-full first:rounded-l-full last:rounded-r-full"
                style={{ flexGrow: part.count, flexBasis: 0, background: part.color, "--i": partIndex } as CSSProperties}
              />
            ))}
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            {parts.map((part) => (
              <li key={part.label} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[2px]" style={{ background: part.color }} />
                {part.label} <span className="font-medium text-zinc-700 dark:text-zinc-200">{part.count}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </KpiTile>
  );
}

/** Active leases ending within the next 30 days. */
export function ExpiringTile({ index, stats }: { index: number; stats: DashboardStats }) {
  const count = stats.leasesEndingSoon;
  return (
    <KpiTile
      index={index}
      tone="amber"
      icon={<CalendarX className="h-5 w-5" weight="duotone" />}
      label="Expiring leases"
      link={count > 0 ? { href: "/leases?status=EXPIRING_SOON", label: "View expiring leases" } : { href: "/leases", label: "All leases" }}
    >
      <AnimatedNumber value={count} format={(value) => String(Math.round(value))} className={valueClass} />
      <p className={subClass}>{count === 0 ? "No leases end in the next 30 days" : `${count === 1 ? "lease ends" : "leases end"} in the next 30 days`}</p>
      {count > 0 ? <StatusChip status="warning">Renew or re-let</StatusChip> : <StatusChip status="good">Nothing due</StatusChip>}
    </KpiTile>
  );
}
