// Reconstructed from the production build (module 888078).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async () => {
  const e = await getPortalSession();
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = (
    await prisma.lease.findMany({ where: { tenantId: e.tenantId }, select: { id: true } })
  ).map((e) => e.id);
  const r = await prisma.document.findMany({
    where: { OR: [{ tenantId: e.tenantId }, { leaseId: { in: t } }] },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      type: true,
      size: true,
      url: true,
      createdAt: true,
      lease: {
        select: { unit: { select: { unitNumber: true, property: { select: { name: true } } } } },
      },
    },
  });
  return NextResponse.json(
    r.map((e) => ({
      id: e.id,
      name: e.name,
      type: e.type,
      size: e.size,
      url: e.url,
      createdAt: e.createdAt.toISOString(),
      propertyName: e.lease?.unit.property.name ?? null,
      unitNumber: e.lease?.unit.unitNumber ?? null,
    })),
  );
});
