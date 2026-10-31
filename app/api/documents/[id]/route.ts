// Reconstructed from the production build (module 495121).
import { unlink } from "fs/promises";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import path from "path";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const d = await prisma.document.findUnique({
    where: { id: id },
    include: {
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
  if (!d) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const p = await getActiveBrand();
  if (
    p &&
    (d.property?.brand ??
      d.tenant?.brand ??
      d.lease?.unit.property.brand ??
      d.payment?.lease.unit.property.brand ??
      d.maintenance?.unit.property.brand ??
      null) !== p
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.document.delete({ where: { id: id } });
  try {
    const e = d.url.split("/").pop();
    if (e) {
      const t = path.join(process.cwd(), "private", "uploads", e);
      await unlink(t);
    }
  } catch {}
  return NextResponse.json({ success: true });
});
