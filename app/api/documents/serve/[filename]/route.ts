// Reconstructed from the production build (module 254801).
import { readFile } from "fs/promises";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import path from "path";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { getOwnerSession } from "@/lib/owner-auth";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
const f = {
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
export async function GET(e, { params }) {
  const n = await getServerSession(authOptions);
  const p = n ? null : await getPortalSession();
  const w = n || p ? null : await getOwnerSession();
  if (!n && !p && !w) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { filename } = await params;
  const y = path.basename(filename);
  if (y !== filename || filename.includes("..")) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }
  if (n) {
    const e = await getActiveBrand();
    if (e) {
      const t = await prisma.document.findFirst({
        where: { fileKey: y },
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
      if (
        !t ||
        (t.property?.brand ??
          t.tenant?.brand ??
          t.lease?.unit.property.brand ??
          t.payment?.lease.unit.property.brand ??
          t.maintenance?.unit.property.brand ??
          null) !== e
      ) {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
      }
    }
  }
  if (p || w) {
    var v;
    var R;
    const e = await prisma.document.findFirst({
      where: { fileKey: y },
      select: {
        propertyId: true,
        tenantId: true,
        lease: { select: { tenantId: true, unit: { select: { propertyId: true } } } },
        payment: {
          select: { lease: { select: { tenantId: true, unit: { select: { propertyId: true } } } } },
        },
        maintenance: {
          select: {
            unit: { select: { propertyId: true, leases: { select: { tenantId: true } } } },
          },
        },
      },
    });
    if (!e) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    if (
      !(p
        ? ((v = p.tenantId),
          !!(
            e.tenantId === v ||
            e.lease?.tenantId === v ||
            e.payment?.lease.tenantId === v ||
            e.maintenance?.unit.leases.some((e) => e.tenantId === v)
          ))
        : ((R = (
            await prisma.ownerProperty.findMany({
              where: { ownerId: w.ownerId },
              select: { propertyId: true },
            })
          ).map((e) => e.propertyId)),
          !!(
            (e.propertyId && R.includes(e.propertyId)) ||
            (e.lease && R.includes(e.lease.unit.propertyId)) ||
            (e.payment && R.includes(e.payment.lease.unit.propertyId)) ||
            (e.maintenance && R.includes(e.maintenance.unit.propertyId))
          )))
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }
  const g = path.join(process.cwd(), "private", "uploads", y);
  try {
    const e = await readFile(g);
    const t = f[y.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";
    return new NextResponse(e, {
      status: 200,
      headers: {
        "Content-Type": t,
        "Content-Disposition": `inline; filename="${y}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
