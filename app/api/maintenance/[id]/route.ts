// Reconstructed from the production build (module 433955).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { sendPushToTenant } from "@/lib/push";
const p = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  category: z
    .enum(["PLUMBING", "ELECTRICAL", "HVAC", "STRUCTURAL", "APPLIANCE", "OTHER"])
    .optional(),
  assignedTo: z.string().optional().nullable(),
  resolvedDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
export const PATCH = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const l = await e.json();
  const u = p.safeParse(l);
  if (!u.success) {
    return NextResponse.json({ error: u.error.flatten() }, { status: 400 });
  }
  const { resolvedDate, status, ...R } = u.data;
  const w = await prisma.maintenanceRequest.findUnique({
    where: { id: id },
    include: {
      unit: {
        include: {
          leases: { where: { status: "ACTIVE" }, include: { tenant: true }, take: 1 },
          property: { select: { brand: true } },
        },
      },
    },
  });
  if (!w) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const E = await getActiveBrand();
  if (E && w.unit.property.brand !== E) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const v = await prisma.maintenanceRequest.update({
    where: { id: id },
    data: {
      ...R,
      ...(status ? { status: status } : {}),
      ...(undefined !== resolvedDate
        ? { resolvedDate: resolvedDate ? new Date(resolvedDate) : null }
        : status === "RESOLVED"
          ? { resolvedDate: new Date() }
          : {}),
    },
  });
  if (status && w && status !== w.status) {
    const e = w.unit.leases[0]?.tenant;
    if (e) {
      const t = {
        IN_PROGRESS: "is now in progress",
        RESOLVED: "has been resolved",
        CLOSED: "has been closed",
      }[status];
      if (t) {
        sendPushToTenant(e.id, {
          title: "Maintenance Update",
          body: `Your request "${w.title}" ${t}.`,
          url: "/portal/dashboard?tab=maintenance",
          tag: `maintenance-${id}`,
        }).catch(() => {});
      }
    }
  }
  return NextResponse.json(v);
});
export const GET = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.maintenanceRequest.findUnique({
    where: { id: id },
    include: {
      unit: {
        include: {
          property: true,
          // The tenant currently living in the unit, shown on the request page.
          leases: {
            where: { status: "ACTIVE" },
            select: { id: true, tenant: { select: { id: true, firstName: true, lastName: true, phone: true, email: true } } },
            take: 1,
          },
        },
      },
      documents: true,
      vendor: { select: { id: true, name: true, trade: true, phone: true, email: true } },
      survey: true,
    },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const l = await getActiveBrand();
  return l && o.unit.property.brand !== l
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(o);
});
export const DELETE = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.maintenanceRequest.findUnique({
    where: { id: id },
    select: { unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const l = await getActiveBrand();
  return l && o.unit.property.brand !== l
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : (await prisma.maintenanceRequest.delete({ where: { id: id } }),
      NextResponse.json({ success: true }));
});
