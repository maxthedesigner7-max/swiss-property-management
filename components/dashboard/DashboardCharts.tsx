"use client";
// Dashboard charts, in their own module so the dashboard can load Recharts after the page shows.
// Marks follow the dataviz specs: bars at most 24px with 4px rounded tops on one baseline, 2px lines,
// solid hairline grid, a 10% area wash, end markers with a 2px surface ring, selective direct labels.
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { axisAmount, longMonth, niceTicks, percentOf, shortMonth } from "@/components/dashboard/format";
import type { OccupancyMonth, RevenueMonth } from "@/components/dashboard/types";
import { usePrefersReducedMotion } from "@/components/ui/animated-number";
import { formatCurrency, formatCurrencyCompact } from "@/lib/utils";

const AXIS_TICK = { fontSize: 12, fill: "var(--viz-axis)" };
const BAR_SIZE = 22;

/** Values lead, labels follow; each row is keyed by a short stroke of its series colour. */
function ChartTooltip({ title, rows, footer }: { title: string; rows: { color: string; label: string; value: string }[]; footer?: string }) {
  return (
    <div className="min-w-[180px] rounded-xl border border-zinc-200/80 bg-white/95 px-3 py-2.5 text-sm shadow-xl backdrop-blur dark:border-white/10 dark:bg-zinc-900/95">
      <p className="mb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">{title}</p>
      {rows.map((row) => (
        <p key={row.label} className="flex items-center gap-2 py-0.5">
          <span className="h-0.5 w-3 rounded-full" style={{ background: row.color }} />
          <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">{row.value}</span>
          <span className="text-zinc-500 dark:text-zinc-400">{row.label}</span>
        </p>
      ))}
      {footer && <p className="mt-1.5 border-t border-zinc-100 pt-1.5 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">{footer}</p>}
    </div>
  );
}

/** The part of Recharts' tooltip props these tooltips read. */
type TooltipArgs = { active?: boolean; payload?: ReadonlyArray<{ payload?: unknown }> };

function RevenueTooltip({ active, payload }: TooltipArgs) {
  const row = active ? (payload?.[0]?.payload as RevenueMonth | undefined) : undefined;
  if (!row) {
    return null;
  }
  return (
    <ChartTooltip
      title={longMonth(row.month)}
      rows={[
        { color: "var(--viz-series-1)", label: "collected", value: formatCurrency(row.collected) },
        { color: "var(--viz-ghost)", label: "billed", value: formatCurrency(row.expected) },
      ]}
      footer={row.expected > 0 ? `${percentOf(row.collected, row.expected)}% of billed rent collected` : "Nothing billed this month"}
    />
  );
}

/** Rent billed per month (grey) with what was collected drawn over it (blue). */
export function RevenueChart({ data }: { data: RevenueMonth[] }) {
  const reduceMotion = usePrefersReducedMotion();
  // Only the latest month gets a direct label: give it its own field for the LabelList to read.
  const rows = data.map((month, index) => ({ ...month, latestCollected: index === data.length - 1 ? month.collected : null }));
  const ticks = niceTicks(Math.max(0, ...data.map((month) => Math.max(month.collected, month.expected))));
  return (
    <div className="h-[268px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} barGap={-BAR_SIZE} barCategoryGap="28%" margin={{ top: 22, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
          <XAxis dataKey="month" tickFormatter={shortMonth} tick={AXIS_TICK} axisLine={false} tickLine={false} dy={6} />
          <YAxis domain={[0, ticks[ticks.length - 1]]} ticks={ticks} tickFormatter={axisAmount} tick={AXIS_TICK} axisLine={false} tickLine={false} width={44} />
          <Tooltip cursor={{ fill: "var(--viz-grid)", fillOpacity: 0.6 }} content={(props) => <RevenueTooltip {...props} />} />
          <Bar
            dataKey="expected"
            fill="var(--viz-ghost)"
            barSize={BAR_SIZE}
            radius={[4, 4, 0, 0]}
            isAnimationActive={!reduceMotion}
            animationDuration={700}
          />
          <Bar
            dataKey="collected"
            fill="var(--viz-series-1)"
            barSize={BAR_SIZE}
            radius={[4, 4, 0, 0]}
            isAnimationActive={!reduceMotion}
            animationBegin={200}
            animationDuration={900}
          >
            <LabelList
              dataKey="latestCollected"
              content={(label) => {
                const { x, y, width, value } = label as { x?: number; y?: number; width?: number; value?: number | null };
                return typeof value === "number" && value > 0 && x != null && y != null && width != null ? (
                  <text x={x + width / 2} y={y - 8} textAnchor="middle" className="fill-zinc-700 text-[11px] font-semibold dark:fill-zinc-200">
                    {formatCurrencyCompact(value)}
                  </text>
                ) : null;
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function OccupancyTooltip({ active, payload }: TooltipArgs) {
  const row = active ? (payload?.[0]?.payload as OccupancyMonth | undefined) : undefined;
  if (!row) {
    return null;
  }
  return (
    <ChartTooltip
      title={longMonth(row.month)}
      rows={[{ color: "var(--viz-series-1)", label: "of units leased", value: `${row.occupancyRate}%` }]}
    />
  );
}

/** Share of units under lease per month, with the latest value labelled at the line's end. */
export function OccupancyTrendChart({ data }: { data: OccupancyMonth[] }) {
  const reduceMotion = usePrefersReducedMotion();
  const lastIndex = data.length - 1;
  return (
    <div className="h-[268px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 40, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="dash-occupancy-wash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--viz-series-1)" stopOpacity={0.16} />
              <stop offset="100%" stopColor="var(--viz-series-1)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
          <XAxis dataKey="month" tickFormatter={shortMonth} tick={AXIS_TICK} axisLine={false} tickLine={false} dy={6} />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(value: number) => `${value}%`}
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <Tooltip
            cursor={{ stroke: "var(--viz-axis)", strokeOpacity: 0.4, strokeWidth: 1 }}
            content={(props) => <OccupancyTooltip {...props} />}
          />
          <Area
            type="monotone"
            dataKey="occupancyRate"
            stroke="var(--viz-series-1)"
            strokeWidth={2}
            fill="url(#dash-occupancy-wash)"
            isAnimationActive={!reduceMotion}
            animationDuration={1100}
            activeDot={{ r: 5, fill: "var(--viz-series-1)", stroke: "var(--viz-surface)", strokeWidth: 2 }}
            dot={(dot: { cx?: number; cy?: number; index?: number; payload?: OccupancyMonth }) => {
              const { cx, cy, index, payload } = dot;
              if (cx == null || cy == null || index !== lastIndex || !payload) {
                return <g key={`dot-${index}`} />;
              }
              return (
                <g key={`dot-${index}`}>
                  <circle cx={cx} cy={cy} r={5} fill="var(--viz-series-1)" stroke="var(--viz-surface)" strokeWidth={2} />
                  <text x={cx + 10} y={cy + 4} className="fill-zinc-700 text-[12px] font-semibold dark:fill-zinc-200">
                    {payload.occupancyRate}%
                  </text>
                </g>
              );
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
