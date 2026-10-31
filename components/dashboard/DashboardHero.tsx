"use client";
import { ArrowsClockwise, CreditCard, FileText, Receipt, UserPlus } from "@phosphor-icons/react";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { percentOf, wholeNumber } from "@/components/dashboard/format";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn } from "@/lib/utils";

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

/** "Updated just now / 40s ago / 3m ago"; ticks on its own so the rest of the dashboard doesn't re-render. */
function UpdatedLabel({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [since]);
  const seconds = Math.max(0, Math.floor((now - since) / 1000));
  return <>{seconds < 10 ? "Updated just now" : seconds < 60 ? `Updated ${seconds}s ago` : `Updated ${Math.floor(seconds / 60)}m ago`}</>;
}

function QuickAction({
  icon,
  label,
  hint,
  href,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  href?: string;
  onClick?: () => void;
}) {
  const body = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/20 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block truncate text-xs text-blue-100/70">{hint}</span>
      </span>
    </>
  );
  const className = "dash-glass group flex items-center gap-3 rounded-2xl p-3 text-left text-white";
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

/** The banner the dashboard leads with: greeting, this month's rent collection, and quick actions. */
export function DashboardHero({
  userName,
  collected,
  expected,
  updatedAt,
  refreshing,
  onRefresh,
  onRecordPayment,
  onQuickBill,
}: {
  userName?: string | null;
  collected: number;
  expected: number;
  updatedAt: number;
  refreshing: boolean;
  onRefresh: () => void;
  onRecordPayment: () => void;
  onQuickBill: () => void;
}) {
  const clock = useViewerClock();
  const firstName = userName?.trim().split(/\s+/)[0];
  const share = Math.min(100, percentOf(collected, expected));
  const remaining = Math.max(0, expected - collected);
  const iconClass = "h-5 w-5";
  return (
    <section className="dash-hero dash-enter p-5 sm:p-8 lg:p-10" style={{ "--i": 0 } as CSSProperties}>
      <span aria-hidden="true" className="dash-hero-glow -left-20 -top-28 h-72 w-72 bg-sky-400/35" />
      <span aria-hidden="true" className="dash-hero-glow -bottom-36 -right-20 h-80 w-80 bg-fuchsia-500/25 [animation-delay:-6s]" />
      <span aria-hidden="true" className="dash-hero-glow -top-32 right-1/3 h-64 w-64 bg-violet-500/30 [animation-delay:-11s]" />

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-blue-100/75">{clock?.date ?? " "}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {clock?.greeting ?? "Welcome back"}
            {firstName ? `, ${firstName}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          title="Refresh now"
          className="dash-glass flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-blue-50"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="hidden sm:inline">
            <UpdatedLabel since={updatedAt} />
          </span>
          <ArrowsClockwise className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
        </button>
      </div>

      <div className="mt-7 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-blue-100/80">Rent collected this month</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-lg font-medium text-blue-100/70 sm:text-xl">AED</span>
            <AnimatedNumber value={collected} format={wholeNumber} className="text-5xl font-semibold tracking-tight sm:text-6xl" />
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
            <div className="mt-2.5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-blue-100/80">
              <span>
                <strong className="font-semibold text-white">{share}%</strong> of AED {wholeNumber(expected)} expected
              </span>
              <span>{remaining > 0 ? `AED ${wholeNumber(remaining)} to go` : "Target reached"}</span>
            </div>
          </div>
        </div>
        <div className="grid w-full grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:w-[400px] lg:shrink-0">
          <QuickAction href="/tenants/new" icon={<UserPlus className={iconClass} weight="duotone" />} label="New Tenant" hint="Add a tenant profile" />
          <QuickAction href="/leases/new" icon={<FileText className={iconClass} weight="duotone" />} label="New Lease" hint="Start a tenancy" />
          <QuickAction onClick={onRecordPayment} icon={<CreditCard className={iconClass} weight="duotone" />} label="Record Payment" hint="Log rent received" />
          <QuickAction onClick={onQuickBill} icon={<Receipt className={iconClass} weight="duotone" />} label="Quick Bill" hint="Invoice or bill" />
        </div>
      </div>
    </section>
  );
}
