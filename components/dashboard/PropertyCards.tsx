"use client";
import {
  ArrowDown,
  ArrowsDownUp,
  ArrowUp,
  CaretDown,
  Clock,
  MagnifyingGlass,
  MapPin,
  Rows,
  SquaresFour,
} from "@phosphor-icons/react";
import Link from "next/link";
import { type CSSProperties, useMemo, useState } from "react";
import { axisAmount, monthName, percentOf, plural, shortDate, wholeNumber } from "@/components/dashboard/format";
import { Pill, type PillTone } from "@/components/dashboard/Pill";
import type { PropertyCollection } from "@/components/dashboard/types";
import { cn } from "@/lib/utils";

const RESIDENTIAL_TYPES = new Set(["APARTMENT", "VILLA", "TOWNHOUSE", "STUDIO", "PENTHOUSE", "DUPLEX", "LOFT"]);
const TYPE_LABELS: Record<string, string> = { MIXED_USE: "Mixed use", HOTEL_APARTMENT: "Hotel apartment" };
const FIRST_SHOWN = 6;

type TypeFilter = "all" | "residential" | "commercial";
type SortOption = "attention" | "name" | "billed" | "collected" | "occupancy" | "overdue";

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
];

function typeLabel(type: string) {
  return TYPE_LABELS[type] ?? type.charAt(0) + type.slice(1).toLowerCase().replace(/_/g, " ");
}

/** Sorters for properties */
function getComparator(sortBy: SortOption) {
  switch (sortBy) {
    case "name":
      return (a: PropertyCollection, b: PropertyCollection) => a.name.localeCompare(b.name);
    case "billed":
      return (a: PropertyCollection, b: PropertyCollection) => b.billed - a.billed || a.name.localeCompare(b.name);
    case "collected":
      return (a: PropertyCollection, b: PropertyCollection) => b.collected - a.collected || a.name.localeCompare(b.name);
    case "occupancy":
      return (a: PropertyCollection, b: PropertyCollection) => {
        const rateA = a.units > 0 ? a.occupied / a.units : 0;
        const rateB = b.units > 0 ? b.occupied / b.units : 0;
        return rateA - rateB || a.name.localeCompare(b.name);
      };
    case "overdue":
      return (a: PropertyCollection, b: PropertyCollection) => b.overdueAmount - a.overdueAmount || a.name.localeCompare(b.name);
    case "attention":
    default:
      return (a: PropertyCollection, b: PropertyCollection) =>
        b.overdueAmount - a.overdueAmount ||
        Math.max(0, b.billed - b.collected) - Math.max(0, a.billed - a.collected) ||
        a.name.localeCompare(b.name);
  }
}

function statusOf(property: PropertyCollection): { tone: PillTone; label: string } {
  if (property.overdueCount > 0) {
    return { tone: "critical", label: property.overdueCount === 1 ? "1 overdue" : `${property.overdueCount} overdue` };
  }
  if (property.billed === 0) {
    return { tone: "neutral", label: "Nothing due" };
  }
  return property.collected >= property.billed ? { tone: "good", label: "All paid" } : { tone: "warning", label: "Pending" };
}

/** Six months of collected rent as a small line (smoothed through the points). */
function Sparkline({ values }: { values: number[] }) {
  const width = 84;
  const height = 28;
  const pad = 3;
  const max = Math.max(0, ...values);
  const points = values.map((value, index) => ({
    x: pad + (index * (width - 2 * pad)) / Math.max(1, values.length - 1),
    y: max > 0 ? height - pad - (value / max) * (height - 2 * pad) : height - pad,
  }));
  let path = points.length ? `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}` : "";
  for (let index = 0; index < points.length - 1; index++) {
    const previous = points[Math.max(0, index - 1)];
    const from = points[index];
    const to = points[index + 1];
    const next = points[Math.min(points.length - 1, index + 2)];
    const c1 = { x: from.x + (to.x - previous.x) / 6, y: from.y + (to.y - previous.y) / 6 };
    const c2 = { x: to.x - (next.x - from.x) / 6, y: to.y - (next.y - from.y) / 6 };
    path += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
  }
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" className="shrink-0 overflow-visible">
      <path d={path} fill="none" stroke="var(--accent-fill)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Stat({ label, children, first = false }: { label: string; children: React.ReactNode; first?: boolean }) {
  return (
    <div className={cn("min-w-0 px-2.5", !first && "border-l border-zinc-200 dark:border-white/10")}>
      <dt className="truncate text-[10px] font-semibold uppercase tracking-[0.04em] text-zinc-600 dark:text-zinc-400">{label}</dt>
      <dd className="mt-1 font-display text-[15px] font-bold tabular-nums text-zinc-950 dark:text-zinc-50">{children}</dd>
    </div>
  );
}

function PropertyCard({ property, index }: { property: PropertyCollection; index: number }) {
  const status = statusOf(property);
  const share = percentOf(property.collected, property.billed);
  const remaining = Math.max(0, property.billed - property.collected);
  const place = property.emirate && property.emirate !== property.city ? `${property.city}, ${property.emirate}` : property.city;
  return (
    <article
      className="dash-card dash-enter lift flex min-w-0 flex-col gap-3.5 p-[18px]"
      style={{ "--i": Math.min(index, 8) } as CSSProperties}
      aria-labelledby={`property-${property.id}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.07em] text-zinc-700 dark:text-zinc-300">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-[2px] bg-brand-fill" />
          <span className="truncate">{typeLabel(property.type)}</span>
        </span>
        <Pill tone={status.tone} dot small>
          {status.label}
        </Pill>
      </div>

      <div className="min-w-0">
        <h3 id={`property-${property.id}`} className="truncate font-display text-[17px] font-bold tracking-[-0.01em] text-zinc-950 dark:text-zinc-50">
          {property.name}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-zinc-600 dark:text-zinc-400">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {place} · {plural(property.units, "unit")}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
        <span className="font-display text-2xl font-bold tracking-[-0.02em] tabular-nums text-zinc-950 dark:text-zinc-50">
          AED {wholeNumber(property.collected)}
        </span>
        <span className="text-[13px] tabular-nums text-zinc-600 dark:text-zinc-400">/ AED {wholeNumber(property.billed)}</span>
        <span className="ml-auto rounded-full bg-zinc-100 px-2.5 py-1 text-[12.5px] font-bold tabular-nums text-zinc-950 dark:bg-white/10 dark:text-zinc-100">
          {property.billed > 0 ? `${share}%` : "—"}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${property.name}: ${monthName(property.month)} rent collected`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, share)}
        className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10"
      >
        <div className="dash-grow-x h-full rounded-full bg-brand-fill" style={{ width: `${Math.min(100, share)}%` }} />
      </div>
      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-[13px] text-zinc-600 dark:text-zinc-400">
        <span>
          {property.billed === 0 ? "No rent due this month" : remaining > 0 ? `AED ${wholeNumber(remaining)} to collect` : "Fully collected"}
        </span>
        {property.overdueCount > 0 ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-red-700 dark:text-red-300">
            <Clock className="h-3.5 w-3.5" />
            {plural(property.oldestDaysOverdue, "day")} overdue
          </span>
        ) : property.nextDueDate ? (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Next due {shortDate(property.nextDueDate)}
          </span>
        ) : null}
      </div>

      <dl className="grid grid-cols-4 rounded-[10px] bg-[var(--surface-sunken)] py-3">
        <Stat label="Units" first>
          {property.units}
        </Stat>
        <Stat label="Occupied">{property.occupied}</Stat>
        <Stat label="Vacant">{property.vacant}</Stat>
        <Stat label="Overdue">
          {property.overdueAmount > 0 ? <span className="text-red-700 dark:text-red-300">{axisAmount(property.overdueAmount)}</span> : "—"}
        </Stat>
      </dl>

      <div className="flex items-center gap-2.5">
        <Sparkline values={property.history} />
        <span className="text-[12.5px] text-zinc-600 dark:text-zinc-400">6-mo collected</span>
        <span className="ml-auto">
          {property.overdueCount > 0 ? (
            <Pill tone="critical" icon={<ArrowDown weight="bold" />}>
              Behind
            </Pill>
          ) : (
            <Pill tone="good" icon={<ArrowUp weight="bold" />}>
              On track
            </Pill>
          )}
        </span>
      </div>

      <Link
        href={`/properties/${property.id}`}
        className="flex h-10 items-center justify-center rounded-[10px] border border-[#dadddb] bg-[var(--surface-sunken)] text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/5"
      >
        View property<span className="sr-only">: {property.name}</span>
      </Link>
    </article>
  );
}

/** Table view for compact multi-property inspection */
function PropertyTableView({ properties }: { properties: PropertyCollection[] }) {
  return (
    <div className="dash-card overflow-x-auto p-0">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--dash-card-border)] bg-[var(--surface-sunken)] text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <th className="px-4 py-3">Property</th>
            <th className="px-3 py-3">Type</th>
            <th className="px-3 py-3">Units & Occupancy</th>
            <th className="px-3 py-3">Rent Collected</th>
            <th className="px-3 py-3">Overdue</th>
            <th className="px-3 py-3">Next Due</th>
            <th className="px-3 py-3">6-Mo Trend</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--dash-card-border)]">
          {properties.map((property) => {
            const status = statusOf(property);
            const share = percentOf(property.collected, property.billed);
            const occPct = property.units > 0 ? Math.round((property.occupied / property.units) * 100) : 0;
            const place = property.emirate && property.emirate !== property.city ? `${property.city}, ${property.emirate}` : property.city;
            return (
              <tr key={property.id} className="transition-colors hover:bg-zinc-50/60 dark:hover:bg-white/5">
                <td className="px-4 py-3.5">
                  <Link href={`/properties/${property.id}`} className="font-semibold text-zinc-950 hover:underline dark:text-zinc-50">
                    {property.name}
                  </Link>
                  <div className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span>{place}</span>
                  </div>
                </td>
                <td className="px-3 py-3.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {typeLabel(property.type)}
                </td>
                <td className="px-3 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {property.occupied} / {property.units}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-white/10 dark:text-zinc-300">
                      {occPct}%
                    </span>
                  </div>
                  <div className="mt-1 flex h-1.5 w-24 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10">
                    <div style={{ width: `${occPct}%` }} className="bg-brand-fill" />
                  </div>
                </td>
                <td className="px-3 py-3.5">
                  <div className="font-display font-bold text-zinc-950 dark:text-zinc-50">
                    AED {wholeNumber(property.collected)}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    of AED {wholeNumber(property.billed)} ({property.billed > 0 ? `${share}%` : "—"})
                  </div>
                </td>
                <td className="px-3 py-3.5">
                  <Pill tone={status.tone} small dot>
                    {status.label}
                  </Pill>
                  {property.overdueAmount > 0 && (
                    <div className="mt-0.5 text-xs font-semibold text-red-700 dark:text-red-400">
                      AED {wholeNumber(property.overdueAmount)}
                    </div>
                  )}
                </td>
                <td className="px-3 py-3.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {property.nextDueDate ? shortDate(property.nextDueDate) : "—"}
                </td>
                <td className="px-3 py-3.5">
                  <Sparkline values={property.history} />
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    href={`/properties/${property.id}`}
                    className="inline-flex h-8 items-center rounded-lg border border-[var(--dash-card-border)] bg-[var(--surface-sunken)] px-3 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-200 dark:text-zinc-100 dark:hover:bg-white/10"
                  >
                    View
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** The dashboard's property cards: this month's rent collection per property, with search, view modes, and filters. */
export function PropertyCards({ properties, month }: { properties: PropertyCollection[]; month: string }) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [emirate, setEmirate] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("attention");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [showAll, setShowAll] = useState(false);

  const emirates = useMemo(() => [...new Set(properties.map((property) => property.emirate).filter(Boolean))].sort(), [properties]);

  const typeCounts = useMemo(() => {
    return {
      all: properties.length,
      residential: properties.filter((p) => RESIDENTIAL_TYPES.has(p.type)).length,
      commercial: properties.filter((p) => !RESIDENTIAL_TYPES.has(p.type)).length,
    };
  }, [properties]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const comparator = getComparator(sortBy);
    return [...properties].sort(comparator).filter((property) => {
      if (typeFilter !== "all" && RESIDENTIAL_TYPES.has(property.type) !== (typeFilter === "residential")) {
        return false;
      }
      if (emirate && property.emirate !== emirate) {
        return false;
      }
      return !needle || `${property.name} ${property.city} ${property.emirate}`.toLowerCase().includes(needle);
    });
  }, [properties, query, typeFilter, emirate, sortBy]);

  const shown = showAll ? visible : visible.slice(0, FIRST_SHOWN);

  return (
    <section aria-labelledby="dash-properties" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-2.5">
          <h2 id="dash-properties" className="font-display text-lg font-bold tracking-[-0.01em] text-zinc-950 dark:text-zinc-50">
            Properties
          </h2>
          <span className="text-[13.5px] text-zinc-600 dark:text-zinc-400">
            {monthName(month)} rent collection · {visible.length} of {properties.length} shown
          </span>
        </div>

        {/* View mode toggle & Actions */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="View mode"
            className="flex gap-0.5 rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--surface-sunken)] p-[2px]"
          >
            <button
              type="button"
              aria-label="Grid view"
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-[7px] text-xs transition-colors",
                viewMode === "grid"
                  ? "bg-[var(--dash-card)] font-semibold text-zinc-950 shadow-[0_1px_2px_rgb(16_24_20/0.1)] dark:bg-white/10 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
              )}
              onClick={() => setViewMode("grid")}
            >
              <SquaresFour className="h-4 w-4" weight={viewMode === "grid" ? "bold" : "regular"} />
            </button>
            <button
              type="button"
              aria-label="Table view"
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-[7px] text-xs transition-colors",
                viewMode === "table"
                  ? "bg-[var(--dash-card)] font-semibold text-zinc-950 shadow-[0_1px_2px_rgb(16_24_20/0.1)] dark:bg-white/10 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
              )}
              onClick={() => setViewMode("table")}
            >
              <Rows className="h-4 w-4" weight={viewMode === "table" ? "bold" : "regular"} />
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex w-full flex-wrap items-center gap-2.5">
        <label className="relative block flex-1 min-w-[200px]">
          <span className="sr-only">Search properties</span>
          <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search properties by name or city…"
            className="h-9 w-full rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--dash-card)] pl-9 pr-3 text-[13px] text-zinc-950 placeholder:text-zinc-500 dark:text-zinc-100"
          />
        </label>

        {/* Type Filter Buttons */}
        <div role="group" aria-label="Property type" className="inline-flex gap-0.5 rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--surface-sunken)] p-[2px]">
          {TYPE_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={typeFilter === filter.value}
              onClick={() => setTypeFilter(filter.value)}
              className={cn(
                "h-7 rounded-[7px] px-2.5 text-[12.5px] transition-colors",
                typeFilter === filter.value
                  ? "bg-[var(--dash-card)] font-semibold text-zinc-950 shadow-[0_1px_2px_rgb(16_24_20/0.1)] dark:bg-white/10 dark:text-zinc-50"
                  : "font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
              )}
            >
              {filter.label} <span className="opacity-60">({typeCounts[filter.value]})</span>
            </button>
          ))}
        </div>

        {/* Sort selector */}
        <label className="relative inline-flex items-center">
          <span className="sr-only">Sort by</span>
          <ArrowsDownUp className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-9 appearance-none rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--dash-card)] pl-8 pr-7 text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100"
          >
            <option value="attention">Sort: Attention needed</option>
            <option value="name">Sort: Name (A-Z)</option>
            <option value="billed">Sort: Highest billed</option>
            <option value="collected">Sort: Highest collected</option>
            <option value="occupancy">Sort: Lowest occupancy</option>
            <option value="overdue">Sort: Highest overdue</option>
          </select>
          <CaretDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        </label>

        {/* Emirate filter */}
        {emirates.length > 1 && (
          <label className="relative">
            <span className="sr-only">Emirate</span>
            <MapPin className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <select
              value={emirate}
              onChange={(event) => setEmirate(event.target.value)}
              className="h-9 appearance-none rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--dash-card)] pl-8 pr-7 text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100"
            >
              <option value="">All emirates</option>
              {emirates.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <CaretDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          </label>
        )}
      </div>

      {properties.length === 0 ? (
        <div className="dash-card p-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
          No properties in this workspace yet.{" "}
          <Link href="/properties/new" className="font-semibold text-brand-ink hover:underline">
            Add a property
          </Link>
        </div>
      ) : shown.length === 0 ? (
        <div className="dash-card flex flex-col items-center justify-center p-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
          <p>No properties match these filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTypeFilter("all");
              setEmirate("");
            }}
            className="mt-3 text-xs font-semibold text-brand-ink hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : viewMode === "table" ? (
        <PropertyTableView properties={shown} />
      ) : (
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))]">
          {shown.map((property, index) => (
            <PropertyCard key={property.id} property={property} index={index} />
          ))}
        </div>
      )}

      {visible.length > FIRST_SHOWN && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="mx-auto inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#dadddb] bg-[var(--dash-card)] px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/5"
        >
          {showAll ? "Show fewer" : `Show all ${visible.length} properties`}
          <CaretDown className={cn("h-4 w-4 transition-transform", showAll && "rotate-180")} />
        </button>
      )}
    </section>
  );
}
