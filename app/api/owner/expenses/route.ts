// Reconstructed from the production build (module 628076).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { getOwnerSession } from "@/lib/owner-auth";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = await getOwnerSession();
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const i = searchParams.get("status");
  const o = ["PENDING", "APPROVED", "REJECTED", "WITHHELD"].includes(i) ? i : null;
  const l = await prisma.propertyOwner.findUnique({
    where: { id: t.ownerId },
    include: { properties: { select: { propertyId: true } } },
  });
  if (!l) {
    return NextResponse.json({ error: "Owner not found" }, { status: 404 });
  }
  const u = l.properties.map((e) => e.propertyId);
  const d = await prisma.expense.findMany({
    where: { propertyId: { in: u }, ...(o ? { approvalStatus: o } : {}) },
    include: { property: { select: { name: true } } },
    orderBy: { date: "desc" },
    take: 200,
  });
  return NextResponse.json(d);
});
