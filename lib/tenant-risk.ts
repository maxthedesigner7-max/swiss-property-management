import type { PaymentStatus } from "@prisma/client";

const daysBetween = (later: Date, earlier: Date) => Math.floor((later.getTime() - earlier.getTime()) / 864e5);

export interface RiskPayment {
  status: PaymentStatus | string;
  dueDate: Date;
  paidDate: Date | null;
  amount: number;
}

export interface RiskFactor {
  label: string;
  points: number;
}

/**
 * 0–100 payment-risk score from a tenant's payment history (payments due by `asOf`):
 * up to 40 points for a low on-time rate, 35 for how long they're overdue,
 * 15 for a late trend in the last three payments, and 10 for 3+ late/overdue payments.
 * 60+ is HIGH, 30+ MEDIUM.
 */
export function scoreTenantRisk(payments: RiskPayment[], asOf = new Date()) {
  const duePayments = payments
    .filter((payment) => payment.dueDate.getTime() <= asOf.getTime())
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  if (duePayments.length === 0) {
    return {
      score: 0,
      tier: "LOW",
      factors: [],
      onTimeRate: 1,
      duePaymentCount: 0,
      overdueCount: 0,
      overdueAmount: 0,
      maxDaysOverdue: 0,
    };
  }
  let onTimeCount = 0;
  let paidLateCount = 0;
  let overdueCount = 0;
  let overdueFils = 0;
  let maxDaysOverdue = 0;
  const lateHistory: boolean[] = [];
  for (const payment of duePayments) {
    const isPaid = payment.status === "PAID";
    const paidLate = !!isPaid && !!payment.paidDate && daysBetween(payment.paidDate, payment.dueDate) > 0;
    const isOverdue =
      payment.status === "OVERDUE" ||
      payment.status === "PARTIAL" ||
      (!isPaid && payment.dueDate.getTime() < asOf.getTime());
    if (isPaid) {
      if (paidLate) {
        paidLateCount++;
      } else {
        onTimeCount++;
      }
      lateHistory.push(paidLate);
    } else {
      if (isOverdue) {
        overdueCount++;
        overdueFils += Math.round(100 * Math.abs(payment.amount));
        maxDaysOverdue = Math.max(maxDaysOverdue, daysBetween(asOf, payment.dueDate));
        lateHistory.push(true);
      } else {
        lateHistory.push(false);
      }
    }
  }
  const onTimeRate = onTimeCount / duePayments.length;
  const factors: RiskFactor[] = [];
  const onTimePoints = Math.round((1 - onTimeRate) * 40);
  if (onTimePoints > 0) {
    factors.push({ label: `On-time rate ${Math.round(100 * onTimeRate)}%`, points: onTimePoints });
  }
  const overduePoints = maxDaysOverdue > 0 ? Math.round((Math.min(maxDaysOverdue, 90) / 90) * 35) : 0;
  if (overduePoints > 0) {
    factors.push({ label: `Overdue up to ${maxDaysOverdue} days`, points: overduePoints });
  }
  const lastThree = lateHistory.slice(-3);
  let trendPoints = 0;
  if (lastThree.length === 3 && lastThree.every(Boolean)) {
    trendPoints = 15;
  } else {
    if (lastThree.filter(Boolean).length >= 2) {
      trendPoints = 8;
    }
  }
  if (trendPoints > 0) {
    factors.push({ label: "Recent payments trending late", points: trendPoints });
  }
  if (paidLateCount + overdueCount >= 3) {
    factors.push({ label: `${paidLateCount + overdueCount} late/overdue payments`, points: 10 });
  }
  const score = Math.min(
    100,
    factors.reduce((sum, factor) => sum + factor.points, 0),
  );
  return {
    score,
    tier: score >= 60 ? "HIGH" : score >= 30 ? "MEDIUM" : "LOW",
    factors,
    onTimeRate,
    duePaymentCount: duePayments.length,
    overdueCount,
    overdueAmount: overdueFils / 100,
    maxDaysOverdue,
  };
}
