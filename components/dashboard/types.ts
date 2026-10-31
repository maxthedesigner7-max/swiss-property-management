// What the dashboard receives from lib/dashboard.ts getDashboardStats (after JSON serialisation).

export type ArrearsBucketKey = "current" | "d1_30" | "d31_60" | "d61_90" | "d90_plus";

export interface RevenueMonth {
  /** "YYYY-MM" */
  month: string;
  collected: number;
  expected: number;
}

export interface OccupancyMonth {
  /** "YYYY-MM" */
  month: string;
  occupancyRate: number;
}

export interface DashboardStats {
  totalProperties: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  occupancyRate: number;
  expectedMonthlyRevenue: number;
  collectedThisMonth: number;
  overdueAmount: number;
  overduePaymentsCount: number;
  /** Active leases whose end date falls within the next 30 days. */
  leasesEndingSoon: number;
  occupancyTrend: OccupancyMonth[];
  monthlyRevenue: RevenueMonth[];
  arrearsSummary: {
    totalOutstanding: number;
    totalCount: number;
    buckets: { key: ArrearsBucketKey; label: string; amount: number; count: number }[];
    topTenants: {
      tenantId: string;
      tenantName: string;
      amount: number;
      count: number;
      oldestDaysOverdue: number;
    }[];
  };
}
