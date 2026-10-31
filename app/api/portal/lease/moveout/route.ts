// Reconstructed from the production build (module 323735).
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({
  moveOutDate: z
    .string()
    .refine((e) => !isNaN(Date.parse(e)), { message: "Invalid ISO date" })
    .refine((e) => new Date(e) > new Date(), { message: "moveOutDate must be in the future" }),
  reason: z.string().optional(),
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  const r = await getPortalSession();
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const o = d.safeParse(t);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const { moveOutDate, reason } = o.data;
  const c = await prisma.lease.findFirst({
    where: { tenantId: r.tenantId, status: "ACTIVE" },
    include: { unit: { include: { property: true } }, tenant: true },
  });
  if (!c) {
    return NextResponse.json({ error: "No active lease found" }, { status: 400 });
  }
  const p = `${c.tenant.firstName} ${c.tenant.lastName}`;
  const h = c.unit.property.name;
  const x = c.unit.unitNumber;
  await logAudit("PORTAL_MOVEOUT_NOTICE", "LEASE", c.id, null, p, {
    tenantName: p,
    moveOutDate: moveOutDate,
    reason: reason ?? null,
    propertyName: h,
    unitNumber: x,
  });
  return NextResponse.json({ success: true });
});
