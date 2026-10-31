// Reconstructed from the production build (module 371406).
import { NextResponse } from "next/server";
import { z } from "zod";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2e3).optional().nullable(),
  category: z.enum(["PLUMBING", "ELECTRICAL", "HVAC", "STRUCTURAL", "APPLIANCE", "OTHER"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  const r = await getPortalSession();
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const s = await prisma.lease.findFirst({
    where: { tenantId: r.tenantId, status: "ACTIVE" },
    select: { unitId: true },
  });
  if (!s) {
    return NextResponse.json({ error: "No active lease found" }, { status: 400 });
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
  const { title, description, category, priority } = o.data;
  const [h, x, R] = await Promise.all([
    prisma.maintenanceRequest.create({
      data: {
        unitId: s.unitId,
        title: title,
        description: description ?? null,
        category: category,
        priority: priority ?? "MEDIUM",
      },
    }),
    prisma.tenant.findUnique({
      where: { id: r.tenantId },
      select: { firstName: true, lastName: true },
    }),
    prisma.unit.findUnique({
      where: { id: s.unitId },
      include: { property: { select: { name: true } } },
    }),
  ]);
  prisma.notification
    .create({
      data: {
        type: "MAINTENANCE_PENDING",
        title: "New Maintenance Request",
        message: `${x?.firstName ?? ""} ${x?.lastName ?? ""} submitted: "${title}" \xb7 Unit ${R?.unitNumber ?? ""}, ${R?.property?.name ?? ""}`,
        link: `/maintenance/${h.id}`,
      },
    })
    .catch(() => {});
  return NextResponse.json(h, { status: 201 });
});
export const GET = withErrorHandler(async function GET() {
  const e = await getPortalSession();
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await prisma.lease.findFirst({
    where: { tenantId: e.tenantId, status: "ACTIVE" },
    select: { unitId: true, id: true },
  });
  if (!t) {
    return NextResponse.json([]);
  }
  const r = await prisma.maintenanceRequest.findMany({
    where: { unitId: t.unitId },
    orderBy: { reportedDate: "desc" },
    take: 50,
  });
  return NextResponse.json(r);
});
