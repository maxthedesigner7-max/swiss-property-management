export type ArrearsBucket = "current" | "d1_30" | "d31_60" | "d61_90" | "d90_plus";

const BUCKET_ORDER: ArrearsBucket[] = ["current", "d1_30", "d31_60", "d61_90", "d90_plus"];

export const BUCKET_LABELS: Record<ArrearsBucket, string> = {
  current: "Current",
  d1_30: "1–30 days",
  d31_60: "31–60 days",
  d61_90: "61–90 days",
  d90_plus: "90+ days",
};

/** Whole days from `dueDate` to `asOf` (negative if not yet due). */
export function daysOverdue(dueDate: Date, asOf: Date) {
  return Math.floor((asOf.getTime() - dueDate.getTime()) / 864e5);
}

function emptyBuckets(): Record<ArrearsBucket, number> {
  return { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90_plus: 0 };
}

export interface ArrearsItem {
  outstanding: number;
  dueDate: Date;
  propertyId: string;
  propertyName: string;
  tenantId: string;
  tenantName: string;
}

/**
 * Ages unpaid amounts into 0/30/60/90-day buckets, with totals per bucket, per
 * property and per tenant (largest first). Sums in fils to avoid float drift.
 */
export function bucketArrears<T extends ArrearsItem>(items: T[], asOf = new Date()) {
  let totalFils = 0;
  const filsByBucket = emptyBuckets();
  const countByBucket = { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d90_plus: 0 };
  const propertyTotals = new Map<string, { propertyName: string; cents: number; count: number; buckets: Record<ArrearsBucket, number> }>();
  const tenantTotals = new Map<string, { tenantName: string; cents: number; count: number; oldestDaysOverdue: number }>();
  const rows: (T & { daysOverdue: number; bucket: ArrearsBucket })[] = [];
  for (const item of items) {
    const fils = Math.round(100 * item.outstanding);
    const days = daysOverdue(item.dueDate, asOf);
    const bucket: ArrearsBucket =
      days <= 0 ? "current" : days <= 30 ? "d1_30" : days <= 60 ? "d31_60" : days <= 90 ? "d61_90" : "d90_plus";
    totalFils += fils;
    filsByBucket[bucket] += fils;
    countByBucket[bucket] += 1;
    const propertyTotal = propertyTotals.get(item.propertyId) ?? {
      propertyName: item.propertyName,
      cents: 0,
      count: 0,
      buckets: emptyBuckets(),
    };
    propertyTotal.cents += fils;
    propertyTotal.count += 1;
    propertyTotal.buckets[bucket] += fils;
    propertyTotals.set(item.propertyId, propertyTotal);
    const tenantTotal = tenantTotals.get(item.tenantId) ?? {
      tenantName: item.tenantName,
      cents: 0,
      count: 0,
      oldestDaysOverdue: 0,
    };
    tenantTotal.cents += fils;
    tenantTotal.count += 1;
    tenantTotal.oldestDaysOverdue = Math.max(tenantTotal.oldestDaysOverdue, days);
    tenantTotals.set(item.tenantId, tenantTotal);
    rows.push({ ...item, daysOverdue: days, bucket });
  }
  const buckets = BUCKET_ORDER.map((key) => ({
    key,
    label: BUCKET_LABELS[key],
    amount: filsByBucket[key] / 100,
    count: countByBucket[key],
  }));
  const byProperty = [...propertyTotals.entries()]
    .map(([propertyId, total]) => ({
      propertyId,
      propertyName: total.propertyName,
      amount: total.cents / 100,
      count: total.count,
      buckets: {
        current: total.buckets.current / 100,
        d1_30: total.buckets.d1_30 / 100,
        d31_60: total.buckets.d31_60 / 100,
        d61_90: total.buckets.d61_90 / 100,
        d90_plus: total.buckets.d90_plus / 100,
      },
    }))
    .sort((a, b) => b.amount - a.amount);
  const byTenant = [...tenantTotals.entries()]
    .map(([tenantId, total]) => ({
      tenantId,
      tenantName: total.tenantName,
      amount: total.cents / 100,
      count: total.count,
      oldestDaysOverdue: total.oldestDaysOverdue,
    }))
    .sort((a, b) => b.amount - a.amount);
  return {
    asOf: asOf.toISOString(),
    totalOutstanding: totalFils / 100,
    totalCount: items.length,
    buckets,
    byProperty,
    byTenant,
    rows,
  };
}
