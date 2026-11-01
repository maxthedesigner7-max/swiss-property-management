"use client";
import { ChartLineUp, Plus, Receipt } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { AttentionBanner } from "@/components/dashboard/AttentionBanner";
import { ChartCard, ChartLegend, ChartSkeleton, ChartTable } from "@/components/dashboard/ChartCard";
import { CollectionsPanel } from "@/components/dashboard/CollectionsPanel";
import { longMonth, monthName, percentOf, wholeNumber } from "@/components/dashboard/format";
import { ExpiringTile, OccupancyTile, OverdueTile, RentTile } from "@/components/dashboard/KpiTiles";
import { PropertyCards } from "@/components/dashboard/PropertyCards";
import { QuickActionsBar } from "@/components/dashboard/QuickActionsBar";
import { QuickBillDialog } from "@/components/dashboard/QuickBillDialog";
import { RecordPaymentDialog } from "@/components/dashboard/RecordPaymentDialog";
import type { DashboardStats } from "@/components/dashboard/types";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatCurrencyCompact } from "@/lib/utils";

// Charts load dynamically after page renders.
const RevenueChart = dynamic(() => import("@/components/dashboard/DashboardCharts").then((module) => module.RevenueChart), {
  ssr: false,
  loading: () => <ChartSkeleton height={268} />,
});

const OccupancyChart = dynamic(() => import("@/components/dashboard/DashboardCharts").then((module) => module.OccupancyChart), {
  ssr: false,
  loading: () => <ChartSkeleton height={268} />,
});

const REFRESH_INTERVAL_MS = 30_000;

/** "6 of 12 units occupied · AED 30.9K collected in November · AED 7,150 overdue" */
function Summary({ stats }: { stats: DashboardStats }) {
  const month = stats.monthlyRevenue[stats.monthlyRevenue.length - 1];
  const strong = "font-semibold text-zinc-950 dark:text-zinc-50";
  return (
    <>
      <strong className={strong}>
        {stats.occupiedUnits} of {stats.totalUnits}
      </strong>{" "}
      units occupied
      {month && (
        <>
          {" · "}
          <strong className={strong}>{formatCurrencyCompact(month.collected)}</strong> collected in {monthName(month.month)}
        </>
      )}
      {" · "}
      <strong className={strong}>AED {wholeNumber(stats.overdueAmount)}</strong> overdue
    </>
  );
}

export function DashboardContent({ initialData }: { initialData: DashboardStats | null }) {
  const [stats, setStats] = useState(initialData);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);
  const [chartMode, setChartMode] = useState<"revenue" | "occupancy">("revenue");

  /** `fresh` skips the server's short cache; used after this page records something. */
  const refresh = useCallback(async (fresh = false) => {
    try {
      const response = await fetch(fresh ? "/api/dashboard?fresh=1" : "/api/dashboard");
      if (!response.ok) {
        return;
      }
      const body = await response.json();
      if (body.stats) {
        setStats(body.stats);
      }
    } catch {
      // Keep showing the last numbers we have.
    }
  }, []);

  useEffect(() => {
    fetch("/api/notifications/generate", { method: "POST" }).catch((error) => {
      console.error("[dashboard] Failed to generate notifications:", error);
    });
    const timer = setInterval(() => refresh(), REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  if (!stats) {
    return <div className="p-6 text-red-500">Failed to load dashboard data.</div>;
  }

  const billed = stats.monthlyRevenue.reduce((sum, month) => sum + month.expected, 0);
  const collected = stats.monthlyRevenue.reduce((sum, month) => sum + month.collected, 0);
  const currentMonth = stats.monthlyRevenue[stats.monthlyRevenue.length - 1]?.month ?? "";
  const avgOccupancy =
    stats.occupancyTrend.length > 0
      ? Math.round(stats.occupancyTrend.reduce((sum, m) => sum + m.occupancyRate, 0) / stats.occupancyTrend.length)
      : stats.occupancyRate;
  const afterSave = () => refresh(true);

  return (
    <div className="dash-root relative min-h-full">
      <div aria-hidden="true" className="dash-wash" />
      <div className="relative mx-auto flex w-full max-w-[1480px] flex-col gap-6 px-4 pb-10 pt-5 sm:px-6 md:pt-7 lg:px-8">
        <TopBar
          className="p-0 md:p-0"
          title="Dashboard"
          subtitle={<Summary stats={stats} />}
          actions={
            <>
              <Button variant="outline" onClick={() => setBillOpen(true)}>
                <Receipt />
                Quick bill
              </Button>
              <Button onClick={() => setPaymentOpen(true)}>
                <Plus weight="bold" />
                Record payment
              </Button>
            </>
          }
        />

        <AttentionBanner stats={stats} />

        <QuickActionsBar />

        <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <RentTile index={1} stats={stats} />
          <OccupancyTile index={2} stats={stats} />
          <OverdueTile index={3} stats={stats} />
          <ExpiringTile index={4} stats={stats} />
        </section>

        <PropertyCards properties={stats.properties} month={currentMonth} />

        <div className="flex flex-wrap gap-4">
          <ChartCard
            index={5}
            className="min-w-0 flex-[2_1_520px]"
            title={chartMode === "revenue" ? "Rent collection" : "Occupancy trend"}
            subtitle={
              chartMode === "revenue"
                ? billed > 0
                  ? `${percentOf(collected, billed)}% of billed rent collected over the last 6 months`
                  : "Last 6 months"
                : `Average ${avgOccupancy}% occupancy rate over the last 6 months (${stats.occupiedUnits} of ${stats.totalUnits} units current)`
            }
            tabs={{
              active: chartMode,
              onChange: (key) => setChartMode(key as "revenue" | "occupancy"),
              items: [
                { key: "revenue", label: "Rent collection" },
                { key: "occupancy", label: "Occupancy rate" },
              ],
            }}
            legend={
              chartMode === "revenue" ? (
                <ChartLegend
                  items={[
                    { label: "Collected", color: "var(--viz-series-1)" },
                    { label: "Billed", color: "var(--viz-ghost)" },
                  ]}
                />
              ) : (
                <ChartLegend
                  items={[{ label: "Occupancy rate (%)", color: "var(--accent-fill)" }]}
                />
              )
            }
            table={
              chartMode === "revenue" ? (
                <ChartTable
                  caption="Rent billed and collected per month"
                  columns={["Month", "Collected", "Billed", "Rate"]}
                  rows={stats.monthlyRevenue.map((month) => [
                    longMonth(month.month),
                    formatCurrency(month.collected),
                    formatCurrency(month.expected),
                    month.expected > 0 ? `${percentOf(month.collected, month.expected)}%` : "—",
                  ])}
                />
              ) : (
                <ChartTable
                  caption="Occupancy rate per month"
                  columns={["Month", "Occupied Units", "Occupancy Rate"]}
                  rows={stats.occupancyTrend.map((month) => [
                    longMonth(month.month),
                    `${month.occupied ?? "—"} / ${stats.totalUnits} units`,
                    `${month.occupancyRate}%`,
                  ])}
                />
              )
            }
          >
            {chartMode === "revenue" ? (
              billed === 0 && collected === 0 ? (
                <div className="grid h-[268px] place-items-center text-center">
                  <div>
                    <ChartLineUp className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-600" weight="duotone" />
                    <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">No rent billed in the last 6 months</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">Bills appear here once leases generate them.</p>
                  </div>
                </div>
              ) : (
                <RevenueChart data={stats.monthlyRevenue} />
              )
            ) : stats.totalUnits === 0 ? (
              <div className="grid h-[268px] place-items-center text-center">
                <div>
                  <ChartLineUp className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-600" weight="duotone" />
                  <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">No units in workspace</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">Add units to track occupancy rate.</p>
                </div>
              </div>
            ) : (
              <OccupancyChart data={stats.occupancyTrend} />
            )}
          </ChartCard>
          <div className="flex min-w-0 flex-[1_1_300px]">
            <CollectionsPanel
              index={6}
              summary={stats.arrearsSummary}
              upcomingExpirations={stats.upcomingExpirations}
              recentPayments={stats.recentPayments}
            />
          </div>
        </div>
      </div>

      <RecordPaymentDialog open={paymentOpen} onClose={() => setPaymentOpen(false)} onSuccess={afterSave} />
      <QuickBillDialog open={billOpen} onClose={() => setBillOpen(false)} onSuccess={afterSave} />
    </div>
  );
}
