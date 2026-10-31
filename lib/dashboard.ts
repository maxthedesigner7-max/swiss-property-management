import type { Brand } from "@prisma/client";
import { endOfMonth, startOfMonth } from "date-fns";
import { bucketArrears } from "@/lib/arrears";
import { BUSINESS_TIME_ZONE } from "@/lib/dates";
import {
  arrearsWhere,
  balanceOf,
  isOverdue,
  overdueCandidatesWhere,
  receivedBetweenWhere,
  receivedOf,
  sumMoney,
} from "@/lib/payments";
import { prisma } from "@/lib/prisma";
/** Everything the dashboard shows for one workspace, gathered in a single round of parallel queries. */
export async function getDashboardStats(brand: Brand) {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const moneyFields = { amount: true, amountPaid: true, status: true, dueDate: true } as const;
  const timeZone = BUSINESS_TIME_ZONE;
  const [propertyCount, unitsByStatus, activeLeases, receivedThisMonth, overdueCandidates, openMaintenanceCount, maintenanceByCategory, monthlyRevenueRows, occupancyRows, unpaidPayments, leasesEndingSoon] = await Promise.all([
    prisma.property.count({ where: { brand: brand } }),
    prisma.unit.groupBy({ by: ["status"], _count: true, where: { property: { brand: brand } } }),
    prisma.lease.findMany({
      where: { status: "ACTIVE", unit: { property: { brand: brand } } },
      select: { rentAmount: true },
    }),
    prisma.payment.findMany({
      where: {
        ...receivedBetweenWhere(monthStart, new Date(monthEnd.getTime() + 1)),
        lease: { unit: { property: { brand: brand } } },
      },
      select: moneyFields,
    }),
    prisma.payment.findMany({
      where: { ...overdueCandidatesWhere(now), lease: { unit: { property: { brand: brand } } } },
      select: moneyFields,
    }),
    prisma.maintenanceRequest.count({
      where: { status: { in: ["OPEN", "IN_PROGRESS"] }, unit: { property: { brand: brand } } },
    }),
    prisma.maintenanceRequest.groupBy({
      by: ["category"],
      _count: true,
      where: { status: { not: "CLOSED" }, unit: { property: { brand: brand } } },
    }),
    // Rent billed and collected per calendar month (by due date): the last 6 months including this
    // one, every month present even without bills. Months are "YYYY-MM" in the business time zone.
    prisma.$queryRaw<{ month: string; collected: number; expected: number }[]>`
      WITH months AS (
        SELECT generate_series(
          DATE_TRUNC('month', NOW() AT TIME ZONE ${timeZone}) - INTERVAL '5 months',
          DATE_TRUNC('month', NOW() AT TIME ZONE ${timeZone}),
          INTERVAL '1 month'
        ) AS month_start
      ),
      bills AS (
        SELECT p."dueDate" AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone} AS due_local, p.status, p.amount, p."amountPaid"
        FROM "Payment" p
        JOIN "Lease" l ON l.id = p."leaseId"
        JOIN "Unit" u ON u.id = l."unitId"
        JOIN "Property" pr ON pr.id = u."propertyId"
        WHERE pr."brand" = ${brand}::"Brand"
          AND p."dueDate" >= NOW() - INTERVAL '7 months'
      )
      SELECT
        TO_CHAR(m.month_start, 'YYYY-MM') AS month,
        COALESCE(SUM(CASE WHEN b.status = 'PAID' THEN b.amount WHEN b.status = 'PARTIAL' THEN b."amountPaid" ELSE 0 END), 0)::float AS collected,
        COALESCE(SUM(b.amount), 0)::float AS expected
      FROM months m
      LEFT JOIN bills b ON b.due_local >= m.month_start AND b.due_local < m.month_start + INTERVAL '1 month'
      GROUP BY m.month_start
      ORDER BY m.month_start ASC
    `,
    // Units with a lease covering each of the last 6 calendar months (business time zone). The
    // workspace filter sits in the join, so a month never drops out of the series.
    prisma.$queryRaw<{ month: string; occupied: number }[]>`
      WITH months AS (
        SELECT generate_series(
          DATE_TRUNC('month', NOW() AT TIME ZONE ${timeZone}) - INTERVAL '5 months',
          DATE_TRUNC('month', NOW() AT TIME ZONE ${timeZone}),
          INTERVAL '1 month'
        ) AS month_start
      )
      SELECT
        TO_CHAR(m.month_start, 'YYYY-MM') AS month,
        COUNT(DISTINCT l."unitId")::int AS occupied
      FROM months m
      LEFT JOIN "Lease" l
        ON (l."startDate" AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone}) < m.month_start + INTERVAL '1 month'
        AND (l."endDate" IS NULL OR (l."endDate" AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone}) >= m.month_start)
        AND EXISTS (
          SELECT 1 FROM "Unit" u JOIN "Property" pr ON pr.id = u."propertyId"
          WHERE u.id = l."unitId" AND pr."brand" = ${brand}::"Brand"
        )
      GROUP BY m.month_start
      ORDER BY m.month_start ASC
    `,
    prisma.payment.findMany({
      where: {
        ...arrearsWhere(now),
        lease: { unit: { property: { brand: brand } } },
      },
      include: {
        lease: {
          include: {
            tenant: { select: { id: true, firstName: true, lastName: true } },
            unit: { select: { unitNumber: true, property: { select: { id: true, name: true } } } },
          },
        },
      },
    }),
    prisma.lease.count({
      where: {
        status: "ACTIVE",
        endDate: { gte: now, lte: new Date(now.getTime() + 30 * 864e5) },
        unit: { property: { brand: brand } },
      },
    }),
  ]);
  const totalUnits = unitsByStatus.reduce((sum, group) => sum + group._count, 0);
  const occupiedUnits = unitsByStatus.find((group) => group.status === "OCCUPIED")?._count ?? 0;
  const vacantUnits = unitsByStatus.find((group) => group.status === "VACANT")?._count ?? 0;
  const expectedMonthlyRevenue = activeLeases.reduce((sum, lease) => sum + Number(lease.rentAmount), 0);
  const arrearsItems = unpaidPayments.map((payment) => ({
    paymentId: payment.id,
    outstanding: balanceOf(payment),
    dueDate: payment.dueDate,
    status: payment.status,
    leaseId: payment.leaseId,
    tenantId: payment.lease.tenant.id,
    tenantName: `${payment.lease.tenant.firstName} ${payment.lease.tenant.lastName}`,
    propertyId: payment.lease.unit.property.id,
    propertyName: payment.lease.unit.property.name,
    unitNumber: payment.lease.unit.unitNumber,
  }));
  const arrears = bucketArrears(
    arrearsItems.filter((item) => item.outstanding > 0),
    now,
  );
  const overduePayments = overdueCandidates.filter((payment) => isOverdue(payment, now));
  return {
    totalProperties: propertyCount,
    totalUnits: totalUnits,
    occupiedUnits: occupiedUnits,
    vacantUnits: vacantUnits,
    occupancyRate: totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0,
    expectedMonthlyRevenue: expectedMonthlyRevenue,
    collectedThisMonth: sumMoney(receivedThisMonth.map(receivedOf)),
    overdueAmount: sumMoney(overduePayments.map(balanceOf)),
    overduePaymentsCount: overduePayments.length,
    leasesEndingSoon: leasesEndingSoon,
    openMaintenanceRequests: openMaintenanceCount,
    maintenanceByCategory: maintenanceByCategory,
    occupancyTrend: occupancyRows.map((month) => ({
      month: month.month,
      occupancyRate: totalUnits > 0 ? Math.round((Number(month.occupied) / totalUnits) * 100) : 0,
    })),
    monthlyRevenue: monthlyRevenueRows.map((month) => ({
      month: month.month,
      collected: Number(month.collected),
      expected: Number(month.expected),
    })),
    arrearsSummary: {
      totalOutstanding: arrears.totalOutstanding,
      totalCount: arrears.totalCount,
      buckets: arrears.buckets,
      topTenants: arrears.byTenant.slice(0, 5),
    },
    avgDaysVacant: null,
  };
}
