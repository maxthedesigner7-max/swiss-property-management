"use client";
import { ChartBar, Table } from "@phosphor-icons/react";
import { type CSSProperties, type ReactNode, useState } from "react";
import { DashCard } from "@/components/dashboard/DashCard";
import { cn } from "@/lib/utils";

export interface LegendItem {
  label: string;
  color: string;
  /** "rect" for bars and areas, "line" for lines. */
  shape?: "rect" | "line";
}

export function ChartLegend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span
            className={item.shape === "line" ? "h-0.5 w-3.5 rounded-full" : "h-2.5 w-2.5 rounded-[3px]"}
            style={{ background: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export function ChartSkeleton({ height = 260 }: { height?: number }) {
  return <div className="dash-skeleton w-full rounded-xl" style={{ height }} />;
}

/** The accessible twin of a chart: the same numbers as a plain table. */
export function ChartTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-[var(--dash-card-border)] text-xs text-zinc-500 dark:text-zinc-400">
            {columns.map((column, index) => (
              <th key={column} scope="col" className={cn("py-2 font-medium", index === 0 ? "text-left" : "text-right")}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={String(row[0])} className="border-b border-[var(--dash-card-border)] last:border-0">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="py-2 text-left font-medium text-zinc-700 dark:text-zinc-200">
                    {cell}
                  </th>
                ) : (
                  <td key={index} className="py-2 text-right tabular-nums text-zinc-600 dark:text-zinc-300">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A chart in a card, with a Chart/Table switch so every value can be read without hovering. */
export function ChartCard({
  index,
  title,
  subtitle,
  legend,
  table,
  className,
  children,
}: {
  index: number;
  title: string;
  subtitle?: ReactNode;
  legend?: ReactNode;
  table: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const toggleClass = (active: boolean) =>
    cn(
      "grid h-7 w-8 place-items-center rounded-md transition-colors",
      active
        ? "bg-[var(--dash-card)] text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
        : "text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200",
    );
  return (
    <DashCard className={cn("dash-enter flex flex-col p-5 sm:p-6", className)} style={{ "--i": index } as CSSProperties}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4">
          {view === "chart" && legend}
          <div className="flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800/80" role="group" aria-label={`${title}: view as`}>
            <button type="button" className={toggleClass(view === "chart")} aria-pressed={view === "chart"} aria-label="Chart" title="Chart" onClick={() => setView("chart")}>
              <ChartBar className="h-4 w-4" weight="bold" />
            </button>
            <button type="button" className={toggleClass(view === "table")} aria-pressed={view === "table"} aria-label="Table" title="Table" onClick={() => setView("table")}>
              <Table className="h-4 w-4" weight="bold" />
            </button>
          </div>
        </div>
      </div>
      <div className="mt-5 flex-1">{view === "chart" ? children : table}</div>
    </DashCard>
  );
}
