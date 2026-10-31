import { readFile } from "fs/promises";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import path from "path";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { getOwnerSession } from "@/lib/owner-auth";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const MIME_TYPES = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
};
/**
 * Files uploaded through /api/upload but stored on a record rather than as a Document:
 * property photos (Property.images) and tenant Emirates ID copies (Tenant.emiratesIdCopy).
 */
async function findAttachedFile(safeName: string) {
  const url = `/api/documents/serve/${safeName}`;
  const [property, tenant] = await Promise.all([
    prisma.property.findFirst({ where: { images: { has: url } }, select: { id: true, brand: true } }),
    prisma.tenant.findFirst({ where: { emiratesIdCopy: url }, select: { id: true, brand: true } }),
  ]);
  return { property, tenant };
}

export const GET = withErrorHandler(async function GET(request, { params }) {
  const staffSession = await getServerSession(authOptions);
  const tenantSession = staffSession ? null : await getPortalSession();
  const ownerSession = staffSession || tenantSession ? null : await getOwnerSession();
  if (!staffSession && !tenantSession && !ownerSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { filename } = await params;
  // Documents are matched by fileKey, or by URL for records saved before fileKey was
  // set from the uploaded file name (those got a random placeholder key).
  const safeName = path.basename(filename);
  if (safeName !== filename || filename.includes("..")) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }
  if (staffSession) {
    const activeBrand = await getActiveBrand();
    if (activeBrand) {
      const document = await prisma.document.findFirst({
        where: { OR: [{ fileKey: safeName }, { url: { endsWith: `/api/documents/serve/${safeName}` } }] },
        select: {
          property: { select: { brand: true } },
          tenant: { select: { brand: true } },
          lease: { select: { unit: { select: { property: { select: { brand: true } } } } } },
          payment: {
            select: {
              lease: { select: { unit: { select: { property: { select: { brand: true } } } } } },
            },
          },
          maintenance: { select: { unit: { select: { property: { select: { brand: true } } } } } },
        },
      });
      const attached = document ? null : await findAttachedFile(safeName);
      const fileBrand = document
        ? (document.property?.brand ??
          document.tenant?.brand ??
          document.lease?.unit.property.brand ??
          document.payment?.lease.unit.property.brand ??
          document.maintenance?.unit.property.brand ??
          null)
        : (attached?.property?.brand ?? attached?.tenant?.brand ?? null);
      if (fileBrand === null || fileBrand !== activeBrand) {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
      }
    }
  }
  if (tenantSession || ownerSession) {
    var tenantId;
    var ownedPropertyIds;
    const document = await prisma.document.findFirst({
      where: { OR: [{ fileKey: safeName }, { url: { endsWith: `/api/documents/serve/${safeName}` } }] },
      select: {
        propertyId: true,
        tenantId: true,
        lease: { select: { tenantId: true, unit: { select: { propertyId: true } } } },
        payment: {
          select: { lease: { select: { tenantId: true, unit: { select: { propertyId: true } } } } },
        },
        maintenance: {
          select: {
            // Only the unit's current tenant, matching what the portal lists (former tenants
            // could otherwise open documents of requests made after they left).
            unit: {
              select: { propertyId: true, leases: { where: { status: "ACTIVE" }, select: { tenantId: true } } },
            },
          },
        },
      },
    });
    if (!document) {
      // A tenant may open their own ID copy; an owner the photos of properties they own.
      const attached = await findAttachedFile(safeName);
      const allowed = tenantSession
        ? attached.tenant?.id === tenantSession.tenantId
        : !!attached.property &&
          !!(await prisma.ownerProperty.findFirst({
            where: { ownerId: ownerSession.ownerId, propertyId: attached.property.id },
            select: { propertyId: true },
          }));
      if (!allowed) {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
      }
    } else if (
      !(tenantSession
        ? ((tenantId = tenantSession.tenantId),
          !!(
            document.tenantId === tenantId ||
            document.lease?.tenantId === tenantId ||
            document.payment?.lease.tenantId === tenantId ||
            document.maintenance?.unit.leases.some((lease) => lease.tenantId === tenantId)
          ))
        : ((ownedPropertyIds = (
            await prisma.ownerProperty.findMany({
              where: { ownerId: ownerSession.ownerId },
              select: { propertyId: true },
            })
          ).map((ownerProperty) => ownerProperty.propertyId)),
          !!(
            (document.propertyId && ownedPropertyIds.includes(document.propertyId)) ||
            (document.lease && ownedPropertyIds.includes(document.lease.unit.propertyId)) ||
            (document.payment && ownedPropertyIds.includes(document.payment.lease.unit.propertyId)) ||
            (document.maintenance && ownedPropertyIds.includes(document.maintenance.unit.propertyId))
          )))
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }
  const filePath = path.join(process.cwd(), "private", "uploads", safeName);
  try {
    const file = await readFile(filePath);
    const contentType = MIME_TYPES[safeName.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";
    return new NextResponse(file, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${safeName}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
});
