"use client";
import { type CSSProperties, type ReactNode, useState } from "react";
import { DashCard } from "@/components/ui/dash-card";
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

export interface ChartTabItem {
  key: string;
  label: string;
}

/** A chart in a card, with a Chart/Table switch so every value can be read without hovering. */
export function ChartCard({
  index,
  title,
  subtitle,
  legend,
  table,
  tabs,
  className,
  children,
}: {
  index: number;
  title: string;
  subtitle?: ReactNode;
  legend?: ReactNode;
  table: ReactNode;
  tabs?: {
    active: string;
    onChange: (key: string) => void;
    items: ChartTabItem[];
  };
  className?: string;
  children: ReactNode;
}) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const toggleClass = (active: boolean) =>
    cn(
      "h-7 rounded-[7px] px-2.5 text-[12.5px] transition-colors",
      active
        ? "bg-[var(--dash-card)] font-semibold text-zinc-950 shadow-[0_1px_2px_rgb(16_24_20/0.1)] dark:bg-white/10 dark:text-zinc-50"
        : "font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
    );
  return (
    <DashCard className={cn("dash-enter flex flex-col p-5", className)} style={{ "--i": index } as CSSProperties}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] text-zinc-600 dark:text-zinc-400">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {tabs && (
            <div className="flex gap-0.5 rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--surface-sunken)] p-[3px]" role="tablist">
              {tabs.items.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  className={toggleClass(tabs.active === tab.key)}
                  aria-selected={tabs.active === tab.key}
                  onClick={() => tabs.onChange(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
          {view === "chart" && legend}
          <div className="flex gap-0.5 rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--surface-sunken)] p-[3px]" role="group" aria-label={`${title}: view as`}>
            <button type="button" className={toggleClass(view === "chart")} aria-pressed={view === "chart"} onClick={() => setView("chart")}>
              Chart
            </button>
            <button type="button" className={toggleClass(view === "table")} aria-pressed={view === "table"} onClick={() => setView("table")}>
              Table
            </button>
          </div>
        </div>
      </div>
      <div className="mt-5 flex-1">{view === "chart" ? children : table}</div>
    </DashCard>
  );
}
