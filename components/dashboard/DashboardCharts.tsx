"use client";
// Dashboard charts, in their own module so the dashboard can load Recharts after the page shows.
// Marks follow the dataviz specs: thin bars with 4px rounded tops on one baseline, a 4px gap
// between a month's two bars, a solid hairline grid, and one direct label (the latest month).
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { axisAmount, longMonth, niceTicks, percentOf, shortMonth } from "@/components/dashboard/format";
import type { OccupancyMonth, RevenueMonth } from "@/components/dashboard/types";
import { usePrefersReducedMotion } from "@/components/ui/animated-number";
import { ChartTooltip } from "@/components/ui/chart-tooltip";
import { formatCurrency, formatCurrencyCompact } from "@/lib/utils";

const AXIS_TICK = { fontSize: 12, fill: "var(--viz-axis)" };
const BAR_SIZE = 16;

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

/** Rent billed (grey) and collected (orange) per month, side by side. */
export function RevenueChart({ data }: { data: RevenueMonth[] }) {
  const reduceMotion = usePrefersReducedMotion();
  // Only the latest month gets a direct label: give it its own field for the LabelList to read.
  const rows = data.map((month, index) => ({ ...month, latestCollected: index === data.length - 1 ? month.collected : null }));
  const ticks = niceTicks(Math.max(0, ...data.map((month) => Math.max(month.collected, month.expected))));
  return (
    <div className="h-[268px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} barGap={4} barCategoryGap="30%" margin={{ top: 22, right: 8, left: 0, bottom: 0 }}>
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
                  <text x={x + width / 2} y={y - 8} textAnchor="middle" className="fill-zinc-800 text-[11px] font-semibold dark:fill-zinc-200">
                    {formatCurrencyCompact(value).replace("AED ", "")}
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
  const row = active ? (payload?.[0]?.payload as (OccupancyMonth & { latestRate?: number | null }) | undefined) : undefined;
  if (!row) {
    return null;
  }
  return (
    <ChartTooltip
      title={longMonth(row.month)}
      rows={[
        { color: "var(--viz-series-1)", label: "occupancy", value: `${row.occupancyRate}%` },
      ]}
      footer={
        row.occupied != null && row.total != null
          ? `${row.occupied} of ${row.total} units occupied`
          : undefined
      }
    />
  );
}

/** Occupancy rate trend over the last 6 months as an area chart. */
export function OccupancyChart({ data }: { data: OccupancyMonth[] }) {
  const reduceMotion = usePrefersReducedMotion();
  const rows = data.map((month, index) => ({
    ...month,
    latestRate: index === data.length - 1 ? month.occupancyRate : null,
  }));
  return (
    <div className="h-[268px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 22, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="occupancyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--accent-fill)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--accent-fill)" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
          <XAxis dataKey="month" tickFormatter={shortMonth} tick={AXIS_TICK} axisLine={false} tickLine={false} dy={6} />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(val) => `${val}%`}
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <Tooltip cursor={{ stroke: "var(--viz-grid)", strokeWidth: 1 }} content={(props) => <OccupancyTooltip {...props} />} />
          <ReferenceLine y={100} stroke="var(--viz-grid)" strokeDasharray="3 3" />
          <Area
            type="monotone"
            dataKey="occupancyRate"
            stroke="var(--accent-fill)"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#occupancyGradient)"
            isAnimationActive={!reduceMotion}
            animationDuration={800}
          >
            <LabelList
              dataKey="latestRate"
              content={(label) => {
                const { x, y, value } = label as { x?: number; y?: number; value?: number | null };
                return typeof value === "number" && x != null && y != null ? (
                  <text x={x} y={y - 10} textAnchor="middle" className="fill-zinc-800 text-[11px] font-semibold dark:fill-zinc-200">
                    {value}%
                  </text>
                ) : null;
              }}
            />
          </Area>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
