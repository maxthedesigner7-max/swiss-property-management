// Reconstructed from the production build (module 809041).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
const p = z.object({
  propertyId: z.string(),
  unitNumber: z.string().min(1),
  floor: z.number().int().optional().nullable(),
  type: z.enum([
    "STUDIO",
    "ONE_BR",
    "TWO_BR",
    "THREE_BR",
    "FOUR_BR_PLUS",
    "PENTHOUSE",
    "DUPLEX",
    "VILLA",
    "TOWNHOUSE",
    "LOFT",
    "COMMERCIAL",
    "RETAIL",
    "OFFICE",
  ]),
  sizeSqm: z.number().positive().optional().nullable(),
  rentAmount: z.number().positive(),
  status: z.enum(["VACANT", "OCCUPIED", "MAINTENANCE"]).default("VACANT"),
  description: z.string().optional(),
});
export const POST = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await e.json();
  const r = p.safeParse(t);
  if (!r.success) {
    return NextResponse.json({ error: r.error.flatten() }, { status: 400 });
  }
  const o = await getActiveBrand();
  const l = await prisma.property.findUnique({
    where: { id: r.data.propertyId },
    select: { brand: true },
  });
  if (!l || (o && l.brand !== o)) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  const d = await prisma.unit.create({ data: r.data });
  return NextResponse.json(d, { status: 201 });
});
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const r = searchParams.get("propertyId");
  const o = await getActiveBrand();
  if (!o) {
    return NextResponse.json([]);
  }
  const l = await prisma.unit.findMany({
    where: { property: { brand: o }, ...(r ? { propertyId: r } : {}) },
    include: { property: true },
    orderBy: { unitNumber: "asc" },
  });
  return NextResponse.json(l);
});
