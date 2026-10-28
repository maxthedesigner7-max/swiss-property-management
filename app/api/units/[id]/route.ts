// Reconstructed from the production build (module 410305).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
const p = z.object({
  unitNumber: z.string().min(1).optional(),
  floor: z.number().int().optional().nullable(),
  type: z
    .enum([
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
    ])
    .optional(),
  sizeSqm: z.number().positive().optional().nullable(),
  rentAmount: z.number().positive().optional(),
  status: z.enum(["VACANT", "OCCUPIED", "MAINTENANCE"]).optional(),
  description: z.string().optional(),
  vacantSince: z.string().optional().nullable(),
  listingPrice: z.number().positive().optional().nullable(),
  listingNotes: z.string().optional().nullable(),
});
export const PATCH = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await e.json();
  const l = p.safeParse(o);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  const d = await prisma.unit.findUnique({
    where: { id: id },
    select: { property: { select: { brand: true } } },
  });
  if (!d) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const c = await getActiveBrand();
  if (c && d.property.brand !== c) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { vacantSince, ...R } = l.data;
  const v = { ...R };
  if (undefined !== vacantSince) {
    v.vacantSince = vacantSince ? new Date(vacantSince) : null;
  }
  const w = await prisma.unit.update({ where: { id: id }, data: v });
  return NextResponse.json(w);
});
export const GET = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.unit.findUnique({
    where: { id: id },
    include: {
      property: true,
      leases: {
        include: { tenant: true, payments: { orderBy: { dueDate: "desc" } } },
        orderBy: { startDate: "desc" },
      },
      maintenance: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const l = await getActiveBrand();
  return l && o.property.brand !== l
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(o);
});
export const DELETE = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.unit.findUnique({
    where: { id: id },
    select: { property: { select: { brand: true } } },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const l = await getActiveBrand();
  return l && o.property.brand !== l
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : (await prisma.unit.delete({ where: { id: id } }), NextResponse.json({ success: true }));
});
