// Reconstructed from the production build (module 872833).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async () => {
  const e = await getPortalSession();
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await prisma.tenant.findUnique({
    where: { id: e.tenantId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      emergencyContact: true,
      leases: {
        where: { status: "ACTIVE" },
        include: {
          unit: { include: { property: true } },
          payments: {
            orderBy: { dueDate: "desc" },
            take: 100,
            include: { taxInvoice: { select: { number: true } } },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
  return t ? NextResponse.json(t) : NextResponse.json({ error: "Not found" }, { status: 404 });
});
