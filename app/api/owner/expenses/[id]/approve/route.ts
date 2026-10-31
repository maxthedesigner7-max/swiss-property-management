// Reconstructed from the production build (module 378631).
import { NextResponse } from "next/server";
import { z } from "zod";
import { getOwnerSession } from "@/lib/owner-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({ decision: z.enum(["APPROVED", "REJECTED"]), notes: z.string().optional() });
export const POST = withErrorHandler(async function POST(e, { params }) {
  let r;
  const n = await getOwnerSession();
  if (!n) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const p = await prisma.propertyOwner.findUnique({
    where: { id: n.ownerId },
    include: { properties: { select: { propertyId: true } } },
  });
  if (!p) {
    return NextResponse.json({ error: "Owner not found" }, { status: 404 });
  }
  const u = p.properties.map((e) => e.propertyId);
  const c = await prisma.expense.findUnique({ where: { id: id } });
  if (!c) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!u.includes(c.propertyId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  // A decision is final; staff editing the expense puts it back to PENDING for a new one.
  if (c.approvalStatus !== "PENDING") {
    return NextResponse.json(
      { error: `This expense was already ${c.approvalStatus.toLowerCase()}` },
      { status: 409 },
    );
  }
  try {
    r = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const h = d.safeParse(r);
  if (!h.success) {
    return NextResponse.json({ error: h.error.issues[0]?.message }, { status: 400 });
  }
  const x = await prisma.expense.update({
    where: { id: id },
    data: {
      approvalStatus: h.data.decision,
      approvalNotes: h.data.notes ?? null,
      approvedAt: new Date(),
      approvedByOwnerId: n.ownerId,
    },
  });
  return NextResponse.json(x);
});
