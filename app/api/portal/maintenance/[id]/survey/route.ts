// Reconstructed from the production build (module 645743).
import { NextResponse } from "next/server";
import { z } from "zod";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({
  rating: z.number().int().min(1).max(5),
  wouldRecommend: z.boolean().optional(),
  feedback: z.string().optional(),
});
export const POST = withErrorHandler(async function POST(e, { params }) {
  let r;
  const n = await getPortalSession();
  if (!n) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const u = await prisma.maintenanceRequest.findUnique({
    where: { id: id },
    include: {
      unit: { include: { leases: { where: { tenantId: n.tenantId, status: "ACTIVE" } } } },
    },
  });
  if (!u) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (u.unit.leases.length === 0) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (u.status !== "RESOLVED" && u.status !== "CLOSED") {
    return NextResponse.json(
      { error: "Survey only available for resolved requests" },
      { status: 400 },
    );
  }
  if (await prisma.maintenanceSurvey.findUnique({ where: { maintenanceRequestId: id } })) {
    return NextResponse.json({ error: "Survey already submitted" }, { status: 409 });
  }
  try {
    r = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const c = d.safeParse(r);
  if (!c.success) {
    return NextResponse.json({ error: c.error.issues[0]?.message }, { status: 400 });
  }
  const p = await prisma.maintenanceSurvey.create({
    data: { maintenanceRequestId: id, tenantId: n.tenantId, ...c.data },
  });
  return NextResponse.json(p, { status: 201 });
});
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getPortalSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const n = await prisma.maintenanceSurvey.findUnique({ where: { maintenanceRequestId: id } });
  return NextResponse.json(n ?? null);
});
