// Reconstructed from the production build (module 546705).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const R = z.object({
  name: z.string().min(1).optional(),
  street: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  emirate: z.string().min(1).optional(),
  zip: z.string().min(1).optional(),
  country: z.string().optional(),
  type: z
    .enum([
      "APARTMENT",
      "VILLA",
      "TOWNHOUSE",
      "STUDIO",
      "PENTHOUSE",
      "DUPLEX",
      "LOFT",
      "HOTEL_APARTMENT",
      "OFFICE",
      "RETAIL",
      "WAREHOUSE",
      "MIXED_USE",
      "LAND",
    ])
    .optional(),
  brand: z.enum(["SWISS_PROPERTIES", "SWISS_HOMES"]).optional(),
  description: z.string().optional(),
  images: z.array(z.string()).optional(),
});
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.property.findUnique({
    where: { id: id },
    include: {
      units: {
        include: { leases: { where: { status: "ACTIVE" }, include: { tenant: true } } },
        orderBy: { unitNumber: "asc" },
      },
      documents: true,
    },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const u = await getActiveBrand();
  return u && o.brand !== u
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(o);
});
export const PATCH = withErrorHandler(async function PATCH(e, { params }) {
  const a = await getServerSession(authOptions);
  if (!a) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const d = await prisma.property.findUnique({ where: { id: id }, select: { brand: true } });
  if (!d) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const p = await getActiveBrand();
  if (p && d.brand !== p) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const h = await e.json();
  const w = R.safeParse(h);
  if (!w.success) {
    return NextResponse.json({ error: w.error.flatten() }, { status: 400 });
  }
  const E = await prisma.property.update({ where: { id: id }, data: w.data });
  try {
    await logAudit("UPDATE", "Property", id, a.user.id, a.user.name, { name: E.name });
  } catch {}
  return NextResponse.json(E);
});
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  const a = await getServerSession(authOptions);
  if (!a) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const d = await prisma.property.findUnique({ where: { id: id }, select: { brand: true } });
  if (!d) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const p = await getActiveBrand();
  if (p && d.brand !== p) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.property.delete({ where: { id: id } });
  try {
    await logAudit("DELETE", "Property", id, a.user.id, a.user.name);
  } catch {}
  return NextResponse.json({ success: true });
});
