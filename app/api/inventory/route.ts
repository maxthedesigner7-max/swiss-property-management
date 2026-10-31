// Reconstructed from the production build (module 753055).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = z.object({
  name: z.string().min(1).max(200),
  category: z.enum([
    "BEDDING",
    "BATHROOM",
    "KITCHEN",
    "FURNITURE",
    "ELECTRONICS",
    "CLEANING",
    "LINEN",
    "MAINTENANCE_TOOLS",
    "OTHER",
  ]),
  quantity: z.number().int().min(0).default(0),
  minQuantity: z.number().int().min(0).default(0),
  unitOfMeasure: z.string().max(50).default("piece"),
  description: z.string().max(1e3).optional().nullable(),
  notes: z.string().max(1e3).optional().nullable(),
  cost: z.number().min(0).optional().nullable(),
  supplier: z.string().max(200).optional().nullable(),
  purchaseDate: z.string().optional().nullable(),
  propertyId: z.string().optional().nullable(),
  unitId: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const n = searchParams.get("search") ?? "";
  const s = searchParams.get("category") ?? "";
  const u = searchParams.get("propertyId") ?? "";
  const d = searchParams.get("status") ?? "";
  const c = await getActiveBrand();
  if (!c) {
    return NextResponse.json([]);
  }
  const p = await prisma.inventoryItem.findMany({
    where: {
      AND: [
        { OR: [{ property: { brand: c } }, { unit: { property: { brand: c } } }] },
        ...(n
          ? [
              {
                OR: [
                  { name: { contains: n, mode: "insensitive" } },
                  { supplier: { contains: n, mode: "insensitive" } },
                ],
              },
            ]
          : []),
      ],
      ...(s ? { category: s } : {}),
      ...(u ? { propertyId: u } : {}),
    },
    include: {
      property: { select: { id: true, name: true } },
      unit: { select: { id: true, unitNumber: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });
  const h =
    d === "in_stock"
      ? p.filter((e) => e.quantity > e.minQuantity)
      : d === "low_stock"
        ? p.filter((e) => e.quantity > 0 && e.quantity <= e.minQuantity)
        : d === "out_of_stock"
          ? p.filter((e) => e.quantity === 0)
          : p;
  return NextResponse.json(h);
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const n = p.safeParse(t);
  if (!n.success) {
    return NextResponse.json({ error: n.error.flatten() }, { status: 400 });
  }
  const { cost, purchaseDate, ...d } = n.data;
  const c = await getActiveBrand();
  if (c) {
    const [e, t] = await Promise.all([
      d.propertyId
        ? prisma.property.findUnique({ where: { id: d.propertyId }, select: { brand: true } })
        : null,
      d.unitId
        ? prisma.unit.findUnique({
            where: { id: d.unitId },
            select: { property: { select: { brand: true } } },
          })
        : null,
    ]);
    if ((d.propertyId && (!e || e.brand !== c)) || (d.unitId && (!t || t.property.brand !== c))) {
      return NextResponse.json({ error: "Referenced record not found" }, { status: 404 });
    }
  }
  const h = await prisma.inventoryItem.create({
    data: {
      ...d,
      cost: cost != null ? cost : null,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
    },
    include: {
      property: { select: { id: true, name: true } },
      unit: { select: { id: true, unitNumber: true } },
    },
  });
  return NextResponse.json(h, { status: 201 });
});
