"use client";
import { ChartLineUp } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ChartCard, ChartLegend, ChartSkeleton, ChartTable } from "@/components/dashboard/ChartCard";
import { CollectionsPanel } from "@/components/dashboard/CollectionsPanel";
import { DashboardHero } from "@/components/dashboard/DashboardHero";
import { longMonth, percentOf } from "@/components/dashboard/format";
import { ExpiringTile, OccupancyTile, OverdueTile, PortfolioTile } from "@/components/dashboard/KpiTiles";
import { QuickBillDialog } from "@/components/dashboard/QuickBillDialog";
import { RecordPaymentDialog } from "@/components/dashboard/RecordPaymentDialog";
import type { DashboardStats } from "@/components/dashboard/types";
import { formatCurrency } from "@/lib/utils";

// The charts (Recharts, the largest library on this page) load after the page shows.
const RevenueChart = dynamic(() => import("@/components/dashboard/DashboardCharts").then((module) => module.RevenueChart), {
  ssr: false,
  loading: () => <ChartSkeleton height={268} />,
});
const OccupancyTrendChart = dynamic(
  () => import("@/components/dashboard/DashboardCharts").then((module) => module.OccupancyTrendChart),
  { ssr: false, loading: () => <ChartSkeleton height={268} /> },
);

const REFRESH_INTERVAL_MS = 30_000;

export function DashboardContent({ initialData, userName }: { initialData: DashboardStats | null; userName?: string | null }) {
  const [stats, setStats] = useState(initialData);
  const [updatedAt, setUpdatedAt] = useState(() => Date.now());
  const [refreshing, setRefreshing] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);

  /** `fresh` skips the server's short cache; used after this page records something. */
  const refresh = useCallback(async (fresh = false) => {
    setRefreshing(true);
    try {
      const response = await fetch(fresh ? "/api/dashboard?fresh=1" : "/api/dashboard");
      if (!response.ok) {
        return;
      }
      const body = await response.json();
      if (body.stats) {
        setStats(body.stats);
        setUpdatedAt(Date.now());
      }
    } catch {
      // Keep showing the last numbers we have.
    } finally {
      setTimeout(() => setRefreshing(false), 400);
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
  const afterSave = () => refresh(true);

  return (
    <div className="dash-root min-h-full">
      <div className="mx-auto w-full max-w-[1480px] space-y-4 p-4 sm:space-y-5 sm:p-6 lg:p-8">
        <h1 className="sr-only">Dashboard</h1>
        <DashboardHero
          userName={userName}
          collected={stats.collectedThisMonth}
          expected={stats.expectedMonthlyRevenue}
          updatedAt={updatedAt}
          refreshing={refreshing}
          onRefresh={() => refresh(true)}
          onRecordPayment={() => setPaymentOpen(true)}
          onQuickBill={() => setBillOpen(true)}
        />

        <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <OccupancyTile index={1} stats={stats} />
          <OverdueTile index={2} stats={stats} />
          <PortfolioTile index={3} stats={stats} />
          <ExpiringTile index={4} stats={stats} />
        </section>

        <section aria-label="Trends" className="grid gap-4 sm:gap-5 lg:grid-cols-5">
          <ChartCard
            index={5}
            className="lg:col-span-3"
            title="Rent collection"
            subtitle={billed > 0 ? `${percentOf(collected, billed)}% of billed rent collected over 6 months` : "Last 6 months"}
            legend={
              <ChartLegend
                items={[
                  { label: "Collected", color: "var(--viz-series-1)" },
                  { label: "Billed", color: "var(--viz-ghost)" },
                ]}
              />
            }
            table={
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
            }
          >
            {billed === 0 && collected === 0 ? (
              <div className="grid h-[268px] place-items-center text-center">
                <div>
                  <ChartLineUp className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-600" weight="duotone" />
                  <p className="mt-2 text-sm font-medium text-zinc-600 dark:text-zinc-300">No rent billed in the last 6 months</p>
                  <p className="text-xs text-zinc-400">Bills appear here once leases generate them.</p>
                </div>
              </div>
            ) : (
              <RevenueChart data={stats.monthlyRevenue} />
            )}
          </ChartCard>

          <ChartCard
            index={6}
            className="lg:col-span-2"
            title="Occupancy trend"
            subtitle="Share of units under lease, last 6 months"
            table={
              <ChartTable
                caption="Share of units under lease per month"
                columns={["Month", "Units leased"]}
                rows={stats.occupancyTrend.map((month) => [longMonth(month.month), `${month.occupancyRate}%`])}
              />
            }
          >
            <OccupancyTrendChart data={stats.occupancyTrend} />
          </ChartCard>
        </section>

        <CollectionsPanel index={7} summary={stats.arrearsSummary} />
      </div>

      <RecordPaymentDialog open={paymentOpen} onClose={() => setPaymentOpen(false)} onSuccess={afterSave} />
      <QuickBillDialog open={billOpen} onClose={() => setBillOpen(false)} onSuccess={afterSave} />
    </div>
  );
}
