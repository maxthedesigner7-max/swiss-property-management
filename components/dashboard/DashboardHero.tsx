"use client";
import { CreditCard, FileText, Receipt, UserPlus } from "@phosphor-icons/react";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { percentOf, wholeNumber } from "@/components/dashboard/format";
import { AnimatedNumber } from "@/components/ui/animated-number";

function greetingFor(hour: number) {
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

/** Greeting and date follow the viewer's own clock, so they are filled in after mount (hydration-safe). */
function useViewerClock() {
  const [clock, setClock] = useState<{ greeting: string; date: string } | null>(null);
  useEffect(() => {
    const now = new Date();
    setClock({
      greeting: greetingFor(now.getHours()),
      date: new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now),
    });
  }, []);
  return clock;
}

// Every quick action uses the one accent colour (no mixed colours).
const ACCENT_CHIP = "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20";
const ACTION_TINTS = { blue: ACCENT_CHIP, emerald: ACCENT_CHIP, violet: ACCENT_CHIP, amber: ACCENT_CHIP };

function QuickAction({
  icon,
  label,
  hint,
  href,
  onClick,
  tint,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  href?: string;
  onClick?: () => void;
  tint: keyof typeof ACTION_TINTS;
}) {
  const body = (
    <>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${ACTION_TINTS[tint]}`}>
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">{label}</span>
        <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">{hint}</span>
      </span>
    </>
  );
  const className =
    "flex items-center gap-3 rounded-xl border border-[var(--dash-card-border)] bg-[var(--dash-card)] p-3 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-white/15 dark:hover:bg-white/[0.04]";
  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  );
}

/**
 * The card the dashboard leads with: greeting, this month's rent collection, and quick actions.
 * Formal look (2026-11-01): a plain card like the rest of the page — no gradient, glows or grid.
 */
export function DashboardHero({
  userName,
  collected,
  expected,
  onRecordPayment,
  onQuickBill,
}: {
  userName?: string | null;
  collected: number;
  expected: number;
  onRecordPayment: () => void;
  onQuickBill: () => void;
}) {
  const clock = useViewerClock();
  const firstName = userName?.trim().split(/\s+/)[0];
  const share = Math.min(100, percentOf(collected, expected));
  const remaining = Math.max(0, expected - collected);
  const iconClass = "h-[18px] w-[18px]";
  return (
    <section className="dash-card dash-welcome dash-enter p-5 sm:p-7" style={{ "--i": 0 } as CSSProperties}>
      <div className="min-w-0">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{clock?.date ?? " "}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-[1.75rem] dark:text-zinc-50">
          {clock?.greeting ?? "Welcome back"}
          {firstName ? `, ${firstName}` : ""}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-8 border-t border-[var(--dash-card-border)] pt-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Rent collected this month</p>
          <p className="mt-1 flex items-baseline gap-2 text-zinc-900 dark:text-zinc-50">
            <span className="text-base font-medium text-zinc-500 sm:text-lg dark:text-zinc-400">AED</span>
            <AnimatedNumber value={collected} format={wholeNumber} className="text-4xl font-semibold tracking-tight sm:text-5xl" />
          </p>
          <div className="mt-5 max-w-md">
            <div
              className="dash-meter"
              role="meter"
              aria-label="Rent collected against expected this month"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={share}
            >
              {share > 0 && <span style={{ width: `${share}%` }} />}
            </div>
            <div className="mt-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-zinc-600 dark:text-zinc-400">
              <span>
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{share}%</strong> of AED {wholeNumber(expected)} expected
              </span>
              <span>{remaining > 0 ? `AED ${wholeNumber(remaining)} to go` : "Target reached"}</span>
            </div>
          </div>
        </div>
        <div className="grid w-full grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:w-[400px] lg:shrink-0">
          <QuickAction href="/tenants/new" icon={<UserPlus className={iconClass} />} label="New Tenant" tint="blue" hint="Add a tenant profile" />
          <QuickAction href="/leases/new" icon={<FileText className={iconClass} />} label="New Lease" tint="violet" hint="Start a tenancy" />
          <QuickAction onClick={onRecordPayment} icon={<CreditCard className={iconClass} />} label="Record Payment" tint="emerald" hint="Log rent received" />
          <QuickAction onClick={onQuickBill} icon={<Receipt className={iconClass} />} label="Quick Bill" tint="amber" hint="Invoice or bill" />
        </div>
      </div>
    </section>
  );
}
