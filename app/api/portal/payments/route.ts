// Reconstructed from the production build (module 628390).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = await getPortalSession();
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const i = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const o = await prisma.tenant.findUnique({
    where: { id: t.tenantId },
    select: {
      leases: {
        where: { status: { in: ["ACTIVE", "EXPIRED"] } },
        select: { id: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  const l = o?.leases.map((e) => e.id) ?? [];
  if (l.length === 0) {
    return NextResponse.json({ payments: [], total: 0 });
  }
  const [d, u] = await Promise.all([
    prisma.payment.findMany({
      where: { leaseId: { in: l } },
      // id breaks ties so paging never repeats or skips bills with the same due date.
      orderBy: [{ dueDate: "desc" }, { id: "asc" }],
      skip: (i - 1) * 20,
      take: 20,
      include: { taxInvoice: { select: { number: true } } },
    }),
    prisma.payment.count({ where: { leaseId: { in: l } } }),
  ]);
  return NextResponse.json({ payments: d, total: u, page: i, limit: 20 });
});
