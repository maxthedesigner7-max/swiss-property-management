// Reconstructed from the production build (module 925466).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { CacheKeys, cache } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("propertyId") ?? "all";
  const o = parseInt(searchParams.get("month") ?? "1", 10);
  const d = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const c = await getActiveBrand();
  if (!c) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  if (a && a !== "all") {
    const e = await prisma.property.findUnique({ where: { id: a }, select: { brand: true } });
    if (!e || e.brand !== c) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const p = new Date();
  const h = d === p.getFullYear() && o === p.getMonth() + 1;
  const m = CacheKeys.reportSummary(a, String(o), String(d), c);
  const f = await cache.wrap(
    m,
    async () => {
      const e = new Date(d, o - 1, 1);
      const t = new Date(d, o, 0, 23, 59, 59, 999);
      const r = a && a !== "all" ? { id: a } : { brand: c };
      const n = await prisma.property.findMany({
        where: r,
        include: { units: { include: { leases: { where: { status: "ACTIVE" } } } } },
      });
      const i = n.map((e) => {
        const t = e.units.length;
        const a = e.units.filter((e) => e.leases.length > 0).length;
        const r = t > 0 ? Math.round((a / t) * 100) : 0;
        return { name: e.name, totalUnits: t, occupiedUnits: a, occupancyPct: r };
      });
      const l = n.flatMap((e) => e.units.map((e) => e.id));
      const u = await prisma.payment.findMany({
        where: { dueDate: { gte: e, lte: t }, lease: { unitId: { in: l } } },
        include: { lease: { include: { tenant: true, unit: { include: { property: true } } } } },
      });
      const p = u.reduce((e, t) => e + Number(t.amount), 0);
      const h = u.filter((e) => e.status === "PAID").reduce((e, t) => e + Number(t.amount), 0);
      const m = new Date();
      const f = u
        .filter((e) => e.status === "OVERDUE" || (e.status === "PENDING" && e.dueDate < m))
        .map((e) => {
          const t = Math.floor((m.getTime() - new Date(e.dueDate).getTime()) / 864e5);
          return {
            tenantName: `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`,
            unitNumber: e.lease.unit.unitNumber,
            propertyName: e.lease.unit.property.name,
            amount: Number(e.amount),
            daysOverdue: t,
          };
        })
        .sort((e, t) => t.daysOverdue - e.daysOverdue);
      const w = await prisma.maintenanceRequest.findMany({ where: { unitId: { in: l } } });
      const y = {
        open: w.filter((e) => e.status === "OPEN").length,
        inProgress: w.filter((e) => e.status === "IN_PROGRESS").length,
        resolved: w.filter((e) => e.status === "RESOLVED").length,
        closed: w.filter((e) => e.status === "CLOSED").length,
      };
      const R = await prisma.expense.findMany({
        where: { date: { gte: e, lte: t }, propertyId: { in: n.map((e) => e.id) } },
      });
      const g = {};
      for (let e of R) {
        g[e.category] = (g[e.category] ?? 0) + Number(e.amount);
      }
      const v = Object.entries(g)
        .map(([e, t]) => ({ category: e, total: t }))
        .sort((e, t) => t.total - e.total);
      return {
        properties: i,
        revenue: { expected: p, collected: h, outstanding: p - h },
        payments: f,
        maintenance: y,
        topExpenses: v,
      };
    },
    h ? 120 : 600,
  );
  return NextResponse.json(f);
});
