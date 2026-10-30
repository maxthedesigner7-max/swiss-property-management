"use client";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "@/lib/utils";
/** Monthly income bars (rent, short-term rentals), expenses, and net profit as a line. */
export function ProfitChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#71717a" }} />
        <YAxis
          tick={{ fontSize: 12, fill: "#71717a" }}
          tickFormatter={(e) => `AED ${(e / 1e3).toFixed(0)}k`}
        />
        <Tooltip formatter={(e) => (e != null ? formatCurrency(Number(e)) : "—")} />
        <Legend />
        <Bar dataKey="Rent Income" fill="#10b981" radius={[3, 3, 0, 0]} />
        <Bar dataKey="STR Income" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
        <Bar dataKey="Expenses" fill="#ef4444" radius={[3, 3, 0, 0]} />
        <Line
          type="monotone"
          dataKey="Net Profit"
          stroke="#2563eb"
          strokeWidth={2}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
