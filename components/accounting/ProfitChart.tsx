"use client";
// Monthly P&L: rent, short-term-rental and expense bars (validated categorical slots, adjacent order),
// net profit as a dark line on the same single axis, with a zero line when profit goes negative.
// The P&L table under the chart is its table view.
import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartLegend } from "@/components/dashboard/ChartCard";
import { axisAmount, niceRange } from "@/components/dashboard/format";
import { usePrefersReducedMotion } from "@/components/ui/animated-number";
import { ChartTooltip } from "@/components/ui/chart-tooltip";
import { formatCurrency } from "@/lib/utils";

type ProfitRow = { name: string; "Rent Income": number; "STR Income": number; Expenses: number; "Net Profit": number };

const BARS = [
  { key: "Rent Income", color: "var(--viz-series-1)" },
  { key: "STR Income", color: "var(--viz-series-3)" },
  { key: "Expenses", color: "var(--viz-series-2)" },
] as const;
const NET_COLOR = "var(--viz-ink)";
const AXIS_TICK = { fontSize: 12, fill: "var(--viz-axis)" };

type TooltipArgs = { active?: boolean; label?: string | number; payload?: ReadonlyArray<{ payload?: unknown }> };

function ProfitTooltip({ active, label, payload }: TooltipArgs) {
  const row = active ? (payload?.[0]?.payload as ProfitRow | undefined) : undefined;
  if (!row) {
    return null;
  }
  return (
    <ChartTooltip
      title={String(label)}
      rows={[
        ...BARS.map((bar) => ({ color: bar.color, label: bar.key.toLowerCase(), value: formatCurrency(row[bar.key]) })),
        { color: NET_COLOR, label: "net profit", value: formatCurrency(row["Net Profit"]) },
      ]}
    />
  );
}

export function ProfitChart({ data }: { data: ProfitRow[] }) {
  const reduceMotion = usePrefersReducedMotion();
  const values = data.flatMap((row) => [row["Rent Income"], row["STR Income"], row.Expenses, row["Net Profit"]]);
  const ticks = niceRange(Math.min(0, ...values), Math.max(0, ...values));
  return (
    <div>
      <div className="mb-3 flex justify-end">
        <ChartLegend
          items={[
            ...BARS.map((bar) => ({ label: bar.key, color: bar.color })),
            { label: "Net Profit", color: NET_COLOR, shape: "line" as const },
          ]}
        />
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} barGap={2} barCategoryGap="22%" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
            <XAxis dataKey="name" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={6} />
            <YAxis
              domain={[ticks[0], ticks[ticks.length - 1]]}
              ticks={ticks}
              tickFormatter={axisAmount}
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            {ticks[0] < 0 && <ReferenceLine y={0} stroke="var(--viz-axis)" strokeOpacity={0.5} />}
            <Tooltip cursor={{ fill: "var(--viz-grid)", fillOpacity: 0.6 }} content={(props) => <ProfitTooltip {...props} />} />
            {BARS.map((bar, index) => (
              <Bar
                key={bar.key}
                dataKey={bar.key}
                fill={bar.color}
                maxBarSize={16}
                radius={[4, 4, 0, 0]}
                isAnimationActive={!reduceMotion}
                animationBegin={index * 120}
                animationDuration={800}
              />
            ))}
            <Line
              type="monotone"
              dataKey="Net Profit"
              stroke={NET_COLOR}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: NET_COLOR, stroke: "var(--viz-surface)", strokeWidth: 2 }}
              isAnimationActive={!reduceMotion}
              animationDuration={1100}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
