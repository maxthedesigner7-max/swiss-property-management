"use client";
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/utils";
// Dashboard charts, kept in their own module so DashboardContent can load them after the page shows.
function OccupancyTooltip(e) {
  const { active, payload, label } = e;
  return active && payload && payload.length !== 0 ? (
    <div className="bg-white border border-zinc-200 rounded-lg px-3 py-2 shadow-md text-sm">
      <p className="font-semibold text-zinc-700 mb-1">{label}</p>
      <p className="text-blue-600">
        {"Occupancy: "}
        {payload[0].value}%
      </p>
    </div>
  ) : null;
}
export function OccupancyTrendChart({ data }) {
  const a = data.length - 1;
  const r = a >= 0 ? data[a] : null;
  return (
    <div className="relative" style={{ width: "100%", height: 280 }}>
      {r && (
        <div className="absolute right-1 top-0 z-10 rounded-lg border border-blue-100 dark:border-blue-900/30 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
          {"Now: "}
          {r.occupancyRate}%
        </div>
      )}
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorOccupancy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#71717a" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: "#71717a" }}
            tickFormatter={(e) => `${e}%`}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip content={(e) => <OccupancyTooltip {...e} />} />
          <Area
            type="monotone"
            dataKey="occupancyRate"
            stroke="#2563eb"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorOccupancy)"
            dot={function (e) {
              const { cx, cy, index } = e;
              return cx == null || cy == null || index !== a ? null : (
                <circle
                  cx={cx}
                  cy={cy}
                  r={5.5}
                  className="fill-blue-600 dark:fill-blue-500 stroke-white dark:stroke-zinc-900"
                  strokeWidth={2.5}
                />
              );
            }}
            activeDot={{ r: 6, fill: "#2563eb", strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
function TargetDot(e) {
  const { cx, cy } = e;
  return cx == null || cy == null ? null : (
    <circle
      cx={cx}
      cy={cy}
      r={3}
      className="fill-white dark:fill-zinc-900 stroke-zinc-400 dark:stroke-zinc-600"
      strokeWidth={1.4}
    />
  );
}
function RevenueTooltip(e) {
  const { active, payload, label } = e;
  return active && payload && payload.length !== 0 ? (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 shadow-md text-sm">
      <p className="font-semibold text-zinc-700 dark:text-zinc-300 mb-1">{label}</p>
      {payload.map((e, a) => (
        <p key={a} style={{ color: e.color }}>
          {e.name}
          {": "}
          {formatCurrency(Number(e.value))}
        </p>
      ))}
    </div>
  ) : null;
}
/** Collected rent per month as bars, with the expected amount as a dashed line. */
export function RevenueChart({ data }) {
  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="revenueBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity={0.55} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#71717a" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#71717a" }}
            tickFormatter={(e) => (e >= 1e3 ? `${(e / 1e3).toFixed(0)}k` : String(e))}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip content={(e) => <RevenueTooltip {...e} />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="collected"
            name="Collected"
            fill="url(#revenueBarGradient)"
            radius={[5, 5, 0, 0]}
            isAnimationActive={false}
          />
          <Line
            dataKey="expected"
            name="Target"
            stroke="#a1a1aa"
            strokeWidth={1.6}
            strokeDasharray="4 3"
            dot={TargetDot}
            activeDot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
