import type { Brand } from "@prisma/client";
import { endOfMonth, startOfMonth } from "date-fns";
import { bucketArrears, daysOverdue } from "@/lib/arrears";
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

/** "YYYY-MM" of `date` in the business time zone, where the company's calendar months are counted. */
function businessMonthKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: BUSINESS_TIME_ZONE, year: "numeric", month: "2-digit" }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}`;
}

/** The last `count` month keys ending with the month of `date` (business time zone), oldest first. */
function lastMonthKeys(date: Date, count: number) {
  const [year, month] = businessMonthKey(date).split("-").map(Number);
  return Array.from({ length: count }, (_, index) => {
    const offset = month - 1 - (count - 1 - index);
    const shiftedYear = year + Math.floor(offset / 12);
    const shiftedMonth = ((offset % 12) + 12) % 12;
    return `${shiftedYear}-${String(shiftedMonth + 1).padStart(2, "0")}`;
  });
}

/**
 * One row per property for the dashboard's property cards. Money follows the rent-collection chart:
 * bills are counted in the month they are due (business time zone) and "collected" is what was paid
 * on them. Also the overdue balance (any month), the next unpaid due date and 6 months of history.
 */
export async function getPropertyCollections(brand: Brand, now = new Date()) {
  const timeZone = BUSINESS_TIME_ZONE;
  const months = lastMonthKeys(now, 6);
  const currentMonth = months[months.length - 1];
  const [properties, monthRows, overdueCandidates, upcomingBills] = await Promise.all([
    prisma.property.findMany({
      where: { brand: brand },
      select: { id: true, name: true, type: true, city: true, emirate: true, units: { select: { status: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.$queryRaw<{ propertyId: string; month: string; collected: number; billed: number }[]>`
      WITH bills AS (
        SELECT u."propertyId" AS property_id, p."dueDate" AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone} AS due_local, p.status, p.amount, p."amountPaid"
        FROM "Payment" p
        JOIN "Lease" l ON l.id = p."leaseId"
        JOIN "Unit" u ON u.id = l."unitId"
        JOIN "Property" pr ON pr.id = u."propertyId"
        WHERE pr."brand" = ${brand}::"Brand"
          AND p."dueDate" >= NOW() - INTERVAL '7 months'
          AND p."dueDate" < NOW() + INTERVAL '2 months'
      )
      SELECT
        property_id AS "propertyId",
        TO_CHAR(due_local, 'YYYY-MM') AS month,
        COALESCE(SUM(CASE WHEN status = 'PAID' THEN amount WHEN status = 'PARTIAL' THEN "amountPaid" ELSE 0 END), 0)::float AS collected,
        COALESCE(SUM(amount), 0)::float AS billed
      FROM bills
      GROUP BY property_id, TO_CHAR(due_local, 'YYYY-MM')
    `,
    prisma.payment.findMany({
      where: { ...overdueCandidatesWhere(now), lease: { unit: { property: { brand: brand } } } },
      select: { amount: true, amountPaid: true, status: true, dueDate: true, lease: { select: { unit: { select: { propertyId: true } } } } },
    }),
    prisma.payment.findMany({
      where: {
        status: { in: ["PENDING", "PARTIAL"] },
        dueDate: { gte: now, lte: new Date(now.getTime() + 120 * 864e5) },
        lease: { unit: { property: { brand: brand } } },
      },
      select: { dueDate: true, lease: { select: { unit: { select: { propertyId: true } } } } },
      orderBy: { dueDate: "asc" },
    }),
  ]);
  const money = new Map<string, { collected: number; billed: number }>();
  for (const row of monthRows) {
    money.set(`${row.propertyId}|${row.month}`, { collected: Number(row.collected), billed: Number(row.billed) });
  }
  const overdue = new Map<string, { amount: number; count: number; oldestDays: number }>();
  for (const payment of overdueCandidates) {
    if (!isOverdue(payment, now)) {
      continue;
    }
    const propertyId = payment.lease.unit.propertyId;
    const entry = overdue.get(propertyId) ?? { amount: 0, count: 0, oldestDays: 0 };
    entry.amount += balanceOf(payment);
    entry.count += 1;
    entry.oldestDays = Math.max(entry.oldestDays, daysOverdue(payment.dueDate, now));
    overdue.set(propertyId, entry);
  }
  const nextDue = new Map<string, Date>();
  for (const bill of upcomingBills) {
    if (!nextDue.has(bill.lease.unit.propertyId)) {
      nextDue.set(bill.lease.unit.propertyId, bill.dueDate);
    }
  }
  return properties.map((property) => {
    const thisMonth = money.get(`${property.id}|${currentMonth}`) ?? { collected: 0, billed: 0 };
    const owed = overdue.get(property.id);
    return {
      id: property.id,
      name: property.name,
      type: property.type as string,
      city: property.city,
      emirate: property.emirate,
      units: property.units.length,
      occupied: property.units.filter((unit) => unit.status === "OCCUPIED").length,
      vacant: property.units.filter((unit) => unit.status === "VACANT").length,
      maintenance: property.units.filter((unit) => unit.status === "MAINTENANCE").length,
      month: currentMonth,
      billed: thisMonth.billed,
      collected: thisMonth.collected,
      overdueAmount: Math.round((owed?.amount ?? 0) * 100) / 100,
      overdueCount: owed?.count ?? 0,
      oldestDaysOverdue: owed?.oldestDays ?? 0,
      nextDueDate: nextDue.get(property.id)?.toISOString() ?? null,
      history: months.map((month) => money.get(`${property.id}|${month}`)?.collected ?? 0),
    };
  });
}

/**
 * The small figures the app shell shows on every page: menu counts and this month's rent
 * (bills due this month in the business time zone, and what was paid on them).
 */
export async function getNavSummary(brand: Brand) {
  const now = new Date();
  const timeZone = BUSINESS_TIME_ZONE;
  const [properties, tenants, leases, overdueCandidates, rentRows] = await Promise.all([
    prisma.property.count({ where: { brand: brand } }),
    prisma.tenant.count({ where: { brand: brand } }),
    prisma.lease.count({ where: { status: "ACTIVE", unit: { property: { brand: brand } } } }),
    prisma.payment.findMany({
      where: { ...overdueCandidatesWhere(now), lease: { unit: { property: { brand: brand } } } },
      select: { amount: true, amountPaid: true, status: true, dueDate: true },
    }),
    prisma.$queryRaw<{ collected: number; billed: number }[]>`
      SELECT
        COALESCE(SUM(CASE WHEN p.status = 'PAID' THEN p.amount WHEN p.status = 'PARTIAL' THEN p."amountPaid" ELSE 0 END), 0)::float AS collected,
        COALESCE(SUM(p.amount), 0)::float AS billed
      FROM "Payment" p
      JOIN "Lease" l ON l.id = p."leaseId"
      JOIN "Unit" u ON u.id = l."unitId"
      JOIN "Property" pr ON pr.id = u."propertyId"
      WHERE pr."brand" = ${brand}::"Brand"
        AND p."dueDate" >= NOW() - INTERVAL '2 months'
        AND p."dueDate" < NOW() + INTERVAL '2 months'
        AND TO_CHAR(p."dueDate" AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone}, 'YYYY-MM') = ${businessMonthKey(now)}
    `,
  ]);
  return {
    counts: {
      properties: properties,
      tenants: tenants,
      leases: leases,
      overduePayments: overdueCandidates.filter((payment) => isOverdue(payment, now)).length,
    },
    rent: {
      month: businessMonthKey(now),
      billed: Number(rentRows[0]?.billed ?? 0),
      collected: Number(rentRows[0]?.collected ?? 0),
    },
  };
}

/** Everything the dashboard shows for one workspace, gathered in a single round of parallel queries. */
export async function getDashboardStats(brand: Brand) {
  const now = new Date();
  const propertiesPromise = getPropertyCollections(brand, now);
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const moneyFields = { amount: true, amountPaid: true, status: true, dueDate: true } as const;
  const timeZone = BUSINESS_TIME_ZONE;
  const [
    propertyCount,
    unitsByStatus,
    activeLeases,
    receivedThisMonth,
    overdueCandidates,
    monthlyRevenueRows,
    occupancyRows,
    unpaidPayments,
    leasesEndingSoon,
    upcomingExpirations,
    recentPayments,
  ] = await Promise.all([
    prisma.property.count({ where: { brand: brand } }),
    prisma.unit.groupBy({ by: ["status"], _count: true, where: { property: { brand: brand } } }),
    prisma.lease.findMany({
      where: { status: "ACTIVE", unit: { property: { brand: brand } } },
      select: { rentAmount: true, endDate: true },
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
    prisma.lease.findMany({
      where: {
        status: "ACTIVE",
        endDate: { gte: now, lte: new Date(now.getTime() + 60 * 864e5) },
        unit: { property: { brand: brand } },
      },
      select: {
        id: true,
        endDate: true,
        rentAmount: true,
        tenant: { select: { id: true, firstName: true, lastName: true } },
        unit: { select: { unitNumber: true, property: { select: { id: true, name: true } } } },
      },
      orderBy: { endDate: "asc" },
      take: 6,
    }),
    prisma.payment.findMany({
      where: {
        status: "PAID",
        paidDate: { not: null },
        lease: { unit: { property: { brand: brand } } },
      },
      select: {
        id: true,
        amount: true,
        paidDate: true,
        method: true,
        lease: {
          select: {
            id: true,
            tenant: { select: { id: true, firstName: true, lastName: true } },
            unit: { select: { unitNumber: true, property: { select: { id: true, name: true } } } },
          },
        },
      },
      orderBy: { paidDate: "desc" },
      take: 6,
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
  const properties = await propertiesPromise;
  return {
    totalProperties: propertyCount,
    totalUnits: totalUnits,
    occupiedUnits: occupiedUnits,
    vacantUnits: vacantUnits,
    maintenanceUnits: unitsByStatus.find((group) => group.status === "MAINTENANCE")?._count ?? 0,
    activeLeaseCount: activeLeases.length,
    openEndedLeaseCount: activeLeases.filter((lease) => lease.endDate === null).length,
    overdueTenantCount: arrears.byTenant.filter((tenant) => tenant.oldestDaysOverdue > 0).length,
    properties: properties,
    occupancyRate: totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0,
    expectedMonthlyRevenue: expectedMonthlyRevenue,
    collectedThisMonth: sumMoney(receivedThisMonth.map(receivedOf)),
    overdueAmount: sumMoney(overduePayments.map(balanceOf)),
    overduePaymentsCount: overduePayments.length,
    leasesEndingSoon: leasesEndingSoon,
    occupancyTrend: occupancyRows.map((month) => ({
      month: month.month,
      occupancyRate: totalUnits > 0 ? Math.round((Number(month.occupied) / totalUnits) * 100) : 0,
      occupied: Number(month.occupied),
      total: totalUnits,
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
    upcomingExpirations: upcomingExpirations.map((l) => ({
      id: l.id,
      endDate: l.endDate?.toISOString() ?? "",
      rentAmount: Number(l.rentAmount),
      tenantName: `${l.tenant.firstName} ${l.tenant.lastName}`,
      propertyName: l.unit.property.name,
      propertyId: l.unit.property.id,
      unitNumber: l.unit.unitNumber,
      daysRemaining: l.endDate ? Math.max(0, Math.ceil((l.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : 0,
    })),
    recentPayments: recentPayments.map((p) => ({
      id: p.id,
      amount: Number(p.amount),
      paidDate: p.paidDate?.toISOString() ?? null,
      method: p.method,
      tenantName: `${p.lease.tenant.firstName} ${p.lease.tenant.lastName}`,
      propertyName: p.lease.unit.property.name,
      unitNumber: p.lease.unit.unitNumber,
      leaseId: p.lease.id,
    })),
    avgDaysVacant: null,
  };
}
