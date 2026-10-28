// Reconstructed from the production build (module 683764).
import { endOfMonth, startOfMonth } from "date-fns";
import { bucketArrears } from "@/lib/arrears";
import { outstandingOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
export async function getDashboardStats(e) {
  const t = new Date();
  const a = startOfMonth(t);
  const u = endOfMonth(t);
  const [l, d, p, c, m, h, R, y, E, N, A, w] = await Promise.all([
    prisma.property.count({ where: { brand: e } }),
    prisma.unit.groupBy({ by: ["status"], _count: true, where: { property: { brand: e } } }),
    prisma.lease.findMany({
      where: { status: "ACTIVE", unit: { property: { brand: e } } },
      select: { rentAmount: true },
    }),
    prisma.payment.aggregate({
      where: {
        status: "PAID",
        paidDate: { gte: a, lte: u },
        lease: { unit: { property: { brand: e } } },
      },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { status: "OVERDUE", lease: { unit: { property: { brand: e } } } },
      _sum: { amount: true },
    }),
    prisma.payment.count({
      where: { status: "OVERDUE", lease: { unit: { property: { brand: e } } } },
    }),
    prisma.maintenanceRequest.count({
      where: { status: { in: ["OPEN", "IN_PROGRESS"] }, unit: { property: { brand: e } } },
    }),
    prisma.payment.findMany({
      where: {
        status: { in: ["PAID", "OVERDUE", "PENDING"] },
        lease: { unit: { property: { brand: e } } },
      },
      include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
      orderBy: { dueDate: "desc" },
      take: 5,
    }),
    prisma.maintenanceRequest.groupBy({
      by: ["category"],
      _count: true,
      where: { status: { not: "CLOSED" }, unit: { property: { brand: e } } },
    }),
    prisma.$queryRaw`
      SELECT
        TO_CHAR(DATE_TRUNC('month', p."dueDate"), 'Mon YY') as month,
        COALESCE(SUM(CASE WHEN p.status = 'PAID' THEN p.amount ELSE 0 END), 0)::float as collected,
        COALESCE(SUM(p.amount), 0)::float as expected
      FROM "Payment" p
      JOIN "Lease" l ON l.id = p."leaseId"
      JOIN "Unit" u ON u.id = l."unitId"
      JOIN "Property" pr ON pr.id = u."propertyId"
      WHERE p."dueDate" >= NOW() - INTERVAL '6 months'
        AND pr."brand" = ${e}::"Brand"
      GROUP BY DATE_TRUNC('month', p."dueDate")
      ORDER BY DATE_TRUNC('month', p."dueDate") ASC
    `,
    prisma.$queryRaw`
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
      WHERE l.id IS NULL OR pr."brand" = ${e}::"Brand"
      GROUP BY m.month_start
      ORDER BY m.month_start ASC
    `,
    prisma.payment.findMany({
      where: {
        status: { in: ["OVERDUE", "PARTIAL"] },
        lease: { unit: { property: { brand: e } } },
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
  const C = d.reduce((e, t) => e + t._count, 0);
  const O = d.find((e) => e.status === "OCCUPIED")?._count ?? 0;
  const T = d.find((e) => e.status === "VACANT")?._count ?? 0;
  const g = p.reduce((e, t) => e + Number(t.rentAmount), 0);
  const f = w.map((e) => ({
    paymentId: e.id,
    outstanding: outstandingOf(Number(e.amount), Number(e.amountPaid)),
    dueDate: e.dueDate,
    status: e.status,
    leaseId: e.leaseId,
    tenantId: e.lease.tenant.id,
    tenantName: `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`,
    propertyId: e.lease.unit.property.id,
    propertyName: e.lease.unit.property.name,
    unitNumber: e.lease.unit.unitNumber,
  }));
  const v = bucketArrears(f, t);
  return {
    totalProperties: l,
    totalUnits: C,
    occupiedUnits: O,
    vacantUnits: T,
    occupancyRate: C > 0 ? Math.round((O / C) * 100) : 0,
    expectedMonthlyRevenue: g,
    collectedThisMonth: Number(c._sum.amount ?? 0),
    overdueAmount: Number(m._sum.amount ?? 0),
    overduePaymentsCount: h,
    openMaintenanceRequests: R,
    recentPayments: y,
    maintenanceByCategory: E,
    occupancyTrend: A.map((e) => ({
      month: e.month,
      occupancyRate: C > 0 ? Math.round((Number(e.occupied) / C) * 100) : 0,
    })),
    monthlyRevenue: N.map((e) => ({
      month: e.month,
      collected: Number(e.collected),
      expected: Number(e.expected),
    })),
    arrearsSummary: {
      totalOutstanding: v.totalOutstanding,
      totalCount: v.totalCount,
      buckets: v.buckets,
      topTenants: v.byTenant.slice(0, 5),
    },
    avgDaysVacant: null,
  };
}
