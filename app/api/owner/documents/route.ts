// Reconstructed from the production build (module 736918).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { getOwnerSession } from "@/lib/owner-auth";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async () => {
  const e = await getOwnerSession();
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await prisma.propertyOwner.findUnique({
    where: { id: e.ownerId },
    include: { properties: { select: { propertyId: true } } },
  });
  if (!t) {
    return NextResponse.json({ error: "Owner not found" }, { status: 404 });
  }
  const r = t.properties.map((e) => e.propertyId);
  const s = await prisma.document.findMany({
    where: { propertyId: { in: r } },
    include: { property: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json(s);
});
