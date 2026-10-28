import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";

const SERVE_PATH = "/api/documents/serve/";

/** The stored file name if `url` points at a file uploaded through /api/upload, else null. */
function uploadedFileName(url: string) {
  let pathname: string;
  try {
    pathname = new URL(url, "http://localhost").pathname;
  } catch {
    return null;
  }
  const name = pathname.startsWith(SERVE_PATH) ? decodeURIComponent(pathname.slice(SERVE_PATH.length)) : "";
  return name && !name.includes("/") && !name.includes("..") ? name : null;
}

const documentSchema = z.object({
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
export const POST = withErrorHandler(async (request) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const parsed = documentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { name, url, type, size, tenantId, leaseId, propertyId, paymentId, maintenanceId } = parsed.data;
  const activeBrand = await getActiveBrand();
  if (activeBrand) {
    const [property, tenant, lease, payment, maintenance] = await Promise.all([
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
      (propertyId && (!property || property.brand !== activeBrand)) ||
      (tenantId && (!tenant || tenant.brand !== activeBrand)) ||
      (leaseId && (!lease || lease.unit.property.brand !== activeBrand)) ||
      (paymentId && (!payment || payment.lease.unit.property.brand !== activeBrand)) ||
      (maintenanceId && (!maintenance || maintenance.unit.property.brand !== activeBrand))
    ) {
      return NextResponse.json({ error: "Referenced record not found" }, { status: 404 });
    }
  }
  // Files from /api/upload are served by their stored file name, which the serve
  // route looks up as fileKey; links to anything else get a unique placeholder key.
  const fileKey = uploadedFileName(url) ?? `manual-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const document = await prisma.document.create({
    data: {
      name: name,
      url: url,
      fileKey: fileKey,
      type: type,
      size: size ?? null,
      tenantId: tenantId ?? null,
      leaseId: leaseId ?? null,
      propertyId: propertyId ?? null,
      paymentId: paymentId ?? null,
      maintenanceId: maintenanceId ?? null,
    },
  });
  return NextResponse.json(document, { status: 201 });
});
export const GET = withErrorHandler(async (request) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const tenantId = searchParams.get("tenantId");
  const leaseId = searchParams.get("leaseId");
  const propertyId = searchParams.get("propertyId");
  const paymentId = searchParams.get("paymentId");
  const maintenanceId = searchParams.get("maintenanceId");
  const activeBrand = await getActiveBrand();
  if (!activeBrand) {
    return NextResponse.json([]);
  }
  const documents = await prisma.document.findMany({
    where: {
      ...(tenantId ? { tenantId: tenantId } : {}),
      ...(leaseId ? { leaseId: leaseId } : {}),
      ...(propertyId ? { propertyId: propertyId } : {}),
      ...(paymentId ? { paymentId: paymentId } : {}),
      ...(maintenanceId ? { maintenanceId: maintenanceId } : {}),
      OR: [
        { property: { brand: activeBrand } },
        { tenant: { brand: activeBrand } },
        { lease: { unit: { property: { brand: activeBrand } } } },
        { payment: { lease: { unit: { property: { brand: activeBrand } } } } },
        { maintenance: { unit: { property: { brand: activeBrand } } } },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(documents);
});
