import type { Brand } from "@prisma/client";
import { endOfMonth, startOfMonth } from "date-fns";
import { bucketArrears } from "@/lib/arrears";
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
  const [propertyCount, unitsByStatus, activeLeases, receivedThisMonth, overdueCandidates, openMaintenanceCount, recentPayments, maintenanceByCategory, monthlyRevenueRows, occupancyRows, unpaidPayments] = await Promise.all([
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
    prisma.payment.findMany({
      where: {
        status: { in: ["PAID", "PARTIAL", "OVERDUE", "PENDING"] },
        lease: { unit: { property: { brand: brand } } },
      },
      include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
      orderBy: { dueDate: "desc" },
      take: 5,
    }),
    prisma.maintenanceRequest.groupBy({
      by: ["category"],
      _count: true,
      where: { status: { not: "CLOSED" }, unit: { property: { brand: brand } } },
    }),
    prisma.$queryRaw<{ month: string; collected: number; expected: number }[]>`
      SELECT
        TO_CHAR(DATE_TRUNC('month', p."dueDate"), 'Mon YY') as month,
        COALESCE(SUM(CASE WHEN p.status = 'PAID' THEN p.amount WHEN p.status = 'PARTIAL' THEN p."amountPaid" ELSE 0 END), 0)::float as collected,
        COALESCE(SUM(p.amount), 0)::float as expected
      FROM "Payment" p
      JOIN "Lease" l ON l.id = p."leaseId"
      JOIN "Unit" u ON u.id = l."unitId"
      JOIN "Property" pr ON pr.id = u."propertyId"
      WHERE p."dueDate" >= NOW() - INTERVAL '6 months'
        AND pr."brand" = ${brand}::"Brand"
      GROUP BY DATE_TRUNC('month', p."dueDate")
      ORDER BY DATE_TRUNC('month', p."dueDate") ASC
    `,
    prisma.$queryRaw<{ month: string; occupied: number }[]>`
      WITH months AS (
        SELECT generate_series(
          DATE_TRUNC('month', NOW() - INTERVAL '5 months'),
          DATE_TRUNC('month', NOW()),
          INTERVAL '1 month'
        ) AS month_start
      )
      SELECT
        TO_CHAR(m.month_start, 'Mon YY') as month,
        COUNT(DISTINCT l."unitId")::int as occupied
      FROM months m
      LEFT JOIN "Lease" l
        ON l."startDate" <= (m.month_start + INTERVAL '1 month' - INTERVAL '1 day')
        AND (l."endDate" IS NULL OR l."endDate" >= m.month_start)
      LEFT JOIN "Unit" u ON u.id = l."unitId"
      LEFT JOIN "Property" pr ON pr.id = u."propertyId"
      WHERE l.id IS NULL OR pr."brand" = ${brand}::"Brand"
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
    openMaintenanceRequests: openMaintenanceCount,
    recentPayments: recentPayments,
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
