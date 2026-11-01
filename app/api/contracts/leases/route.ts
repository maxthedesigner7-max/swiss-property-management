// Reconstructed from the production build (module 962674).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async () => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const e = await getActiveBrand();
  if (!e) {
    return NextResponse.json([]);
  }
  const t = await prisma.lease.findMany({
    where: { unit: { property: { brand: e } } },
    include: {
      tenant: { select: { firstName: true, lastName: true, email: true } },
      unit: { include: { property: { select: { name: true } } } },
      ejariRegistration: {
        select: { ejariNumber: true, tawtheeqNumber: true, status: true, expiryDate: true },
      },
      contractEdits: { select: { kind: true, updatedAt: true } },
    },
    orderBy: [{ status: "asc" }, { startDate: "desc" }],
  });
  return NextResponse.json(
    t.map((e) => ({
      id: e.id,
      status: e.status,
      startDate: e.startDate.toISOString(),
      endDate: e.endDate?.toISOString() ?? null,
      rentAmount: Number(e.rentAmount),
      tenant: e.tenant,
      unit: { unitNumber: e.unit.unitNumber, property: { name: e.unit.property.name } },
      // Contracts edited by hand on this page (kind -> when).
      editedContracts: Object.fromEntries(e.contractEdits.map((edit) => [edit.kind, edit.updatedAt.toISOString()])),
      ejariRegistration: e.ejariRegistration
        ? {
            ejariNumber: e.ejariRegistration.ejariNumber,
            tawtheeqNumber: e.ejariRegistration.tawtheeqNumber,
            status: e.ejariRegistration.status,
            expiryDate: e.ejariRegistration.expiryDate?.toISOString() ?? null,
          }
        : null,
    })),
  );
});
