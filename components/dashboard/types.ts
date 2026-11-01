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
  occupied?: number;
  total?: number;
}

export interface UpcomingExpiration {
  id: string;
  endDate: string;
  rentAmount: number;
  tenantName: string;
  propertyName: string;
  propertyId: string;
  unitNumber: string;
  daysRemaining: number;
}

export interface RecentPaymentItem {
  id: string;
  amount: number;
  paidDate: string | null;
  method: string | null;
  tenantName: string;
  propertyName: string;
  unitNumber: string;
  leaseId: string;
}

/** One property card: this month's bills by due date (business time zone) and what was paid on them. */
export interface PropertyCollection {
  id: string;
  name: string;
  /** PropertyType, e.g. "APARTMENT", "MIXED_USE". */
  type: string;
  city: string;
  emirate: string;
  units: number;
  occupied: number;
  vacant: number;
  maintenance: number;
  /** "YYYY-MM" */
  month: string;
  billed: number;
  collected: number;
  overdueAmount: number;
  overdueCount: number;
  oldestDaysOverdue: number;
  /** ISO date of the next unpaid bill, if one is due within 120 days. */
  nextDueDate: string | null;
  /** Collected per month, the last 6 months, oldest first. */
  history: number[];
}

export interface DashboardStats {
  totalProperties: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  maintenanceUnits: number;
  activeLeaseCount: number;
  openEndedLeaseCount: number;
  /** Tenants with at least one bill past its due date. */
  overdueTenantCount: number;
  properties: PropertyCollection[];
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
  upcomingExpirations?: UpcomingExpiration[];
  recentPayments?: RecentPaymentItem[];
}
