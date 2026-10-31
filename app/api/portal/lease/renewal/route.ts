// Reconstructed from the production build (module 316709).
import { NextResponse } from "next/server";
import { logAudit } from "@/lib/audit";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const POST = withErrorHandler(async function POST(e) {
  let t;
  const r = await getPortalSession();
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const r = await e.json();
    if (typeof r?.message == "string") {
      t = r.message;
    }
  } catch {}
  const o = await prisma.lease.findFirst({
    where: { tenantId: r.tenantId, status: "ACTIVE" },
    include: { unit: { include: { property: true } }, tenant: true },
  });
  if (!o) {
    return NextResponse.json({ error: "No active lease found" }, { status: 400 });
  }
  const l = `${o.tenant.firstName} ${o.tenant.lastName}`;
  const u = o.unit.property.name;
  const d = o.unit.unitNumber;
  await logAudit("PORTAL_RENEWAL_REQUEST", "LEASE", o.id, null, l, {
    tenantName: l,
    propertyName: u,
    unitNumber: d,
    message: t ?? null,
  });
  return NextResponse.json({ success: true });
});
