// Reconstructed from the production build (module 646371).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
const p = z.object({
  name: z.string().min(1),
  url: z.string().min(1),
  type: z.enum(["LEASE", "RECEIPT", "PHOTO", "INSPECTION", "CONTRACT", "OTHER"]),
  size: z.number().int().optional().nullable(),
  tenantId: z.string().optional().nullable(),
  leaseId: z.string().optional().nullable(),
  propertyId: z.string().optional().nullable(),
  paymentId: z.string().optional().nullable(),
  maintenanceId: z.string().optional().nullable(),
});
export const POST = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await e.json();
  const n = p.safeParse(t);
  if (!n.success) {
    return NextResponse.json({ error: n.error.flatten() }, { status: 400 });
  }
  const { name, url, type, size, tenantId, leaseId, propertyId, paymentId, maintenanceId } = n.data;
  const y = await getActiveBrand();
  if (y) {
    const [e, t, n, r, i] = await Promise.all([
      propertyId
        ? prisma.property.findUnique({ where: { id: propertyId }, select: { brand: true } })
        : null,
      tenantId
        ? prisma.tenant.findUnique({ where: { id: tenantId }, select: { brand: true } })
        : null,
      leaseId
        ? prisma.lease.findUnique({
            where: { id: leaseId },
            select: { unit: { select: { property: { select: { brand: true } } } } },
          })
        : null,
      paymentId
        ? prisma.payment.findUnique({
            where: { id: paymentId },
            select: {
              lease: { select: { unit: { select: { property: { select: { brand: true } } } } } },
            },
          })
        : null,
      maintenanceId
        ? prisma.maintenanceRequest.findUnique({
            where: { id: maintenanceId },
            select: { unit: { select: { property: { select: { brand: true } } } } },
          })
        : null,
    ]);
    if (
      (propertyId && (!e || e.brand !== y)) ||
      (tenantId && (!t || t.brand !== y)) ||
      (leaseId && (!n || n.unit.property.brand !== y)) ||
      (paymentId && (!r || r.lease.unit.property.brand !== y)) ||
      (maintenanceId && (!i || i.unit.property.brand !== y))
    ) {
      return NextResponse.json({ error: "Referenced record not found" }, { status: 404 });
    }
  }
  const f = `manual-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const g = await prisma.document.create({
    data: {
      name: name,
      url: url,
      fileKey: f,
      type: type,
      size: size ?? null,
      tenantId: tenantId ?? null,
      leaseId: leaseId ?? null,
      propertyId: propertyId ?? null,
      paymentId: paymentId ?? null,
      maintenanceId: maintenanceId ?? null,
    },
  });
  return NextResponse.json(g, { status: 201 });
});
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const n = searchParams.get("tenantId");
  const o = searchParams.get("leaseId");
  const l = searchParams.get("propertyId");
  const d = searchParams.get("paymentId");
  const p = searchParams.get("maintenanceId");
  const c = await getActiveBrand();
  if (!c) {
    return NextResponse.json([]);
  }
  const h = await prisma.document.findMany({
    where: {
      ...(n ? { tenantId: n } : {}),
      ...(o ? { leaseId: o } : {}),
      ...(l ? { propertyId: l } : {}),
      ...(d ? { paymentId: d } : {}),
      ...(p ? { maintenanceId: p } : {}),
      OR: [
        { property: { brand: c } },
        { tenant: { brand: c } },
        { lease: { unit: { property: { brand: c } } } },
        { payment: { lease: { unit: { property: { brand: c } } } } },
        { maintenance: { unit: { property: { brand: c } } } },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(h);
});
