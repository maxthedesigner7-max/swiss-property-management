// Reconstructed from the production build (module 4066).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { CacheKeys, cache } from "@/lib/cache";
import { getDashboardStats } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async () => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const e = await getActiveBrand();
  if (!e) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  const t = await cache.wrap(
    CacheKeys.dashboard(e),
    async () => {
      const t = await getDashboardStats(e);
      const [a, n] = await Promise.all([
        prisma.lease.findMany({
          where: { unit: { property: { brand: e } } },
          include: { tenant: true, unit: { include: { property: true } } },
          orderBy: { createdAt: "desc" },
          take: 3,
        }),
        prisma.maintenanceRequest.findMany({
          where: { unit: { property: { brand: e } } },
          include: { unit: { include: { property: true } } },
          orderBy: { createdAt: "desc" },
          take: 3,
        }),
      ]);
      return { stats: t, recentPayments: t.recentPayments, recentLeases: a, recentMaintenance: n };
    },
    120,
  );
  return NextResponse.json(t);
});
