// Reconstructed from the production build (module 20152).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = z.object({
  name: z.string().min(1),
  street: z.string().min(1),
  city: z.string().min(1),
  emirate: z.string().min(1),
  zip: z.string().min(1),
  country: z.string().default("United Arab Emirates"),
  type: z.enum([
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
  ]),
  brand: z.enum(["SWISS_PROPERTIES", "SWISS_HOMES"]).optional(),
  description: z.string().optional(),
  images: z.array(z.string()).default([]),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("search") ?? undefined;
  const o = searchParams.get("type") ?? undefined;
  const l = searchParams.get("emirate") ?? undefined;
  const d = searchParams.get("city") ?? undefined;
  const c = searchParams.get("minUnits") ? parseInt(searchParams.get("minUnits")) : undefined;
  const p = await getActiveBrand();
  if (!p) {
    return NextResponse.json([]);
  }
  const h = await prisma.property.findMany({
    where: {
      brand: p,
      ...(a
        ? {
            OR: [
              { name: { contains: a, mode: "insensitive" } },
              { street: { contains: a, mode: "insensitive" } },
              { city: { contains: a, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(o ? { type: o } : {}),
      ...(l ? { emirate: { contains: l, mode: "insensitive" } } : {}),
      ...(d ? { city: { contains: d, mode: "insensitive" } } : {}),
    },
    include: { units: true, _count: { select: { units: true } } },
    orderBy: { createdAt: "desc" },
  });
  const R = c != null ? h.filter((e) => e._count.units >= c) : h;
  return NextResponse.json(R);
});
export const POST = withErrorHandler(async function POST(e) {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = await e.json();
  const o = h.safeParse(a);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const d = await getActiveBrand();
  const c = await prisma.property.create({
    data: { ...o.data, brand: o.data.brand ?? d ?? "SWISS_PROPERTIES" },
  });
  try {
    await logAudit("CREATE", "Property", c.id, t.user.id, t.user.name, { name: c.name });
  } catch {}
  return NextResponse.json(c, { status: 201 });
});
