// Reconstructed from the production build (module 743721).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
async function d(e) {
  const t = await prisma.inventoryItem.findUnique({
    where: { id: e },
    select: {
      property: { select: { brand: true } },
      unit: { select: { property: { select: { brand: true } } } },
    },
  });
  return t?.property?.brand ?? t?.unit?.property.brand ?? null;
}
const R = z.object({
  name: z.string().min(1).max(200).optional(),
  category: z
    .enum([
      "BEDDING",
      "BATHROOM",
      "KITCHEN",
      "FURNITURE",
      "ELECTRONICS",
      "CLEANING",
      "LINEN",
      "MAINTENANCE_TOOLS",
      "OTHER",
    ])
    .optional(),
  quantity: z.number().int().min(0).optional(),
  minQuantity: z.number().int().min(0).optional(),
  unitOfMeasure: z.string().max(50).optional(),
  description: z.string().max(1e3).optional().nullable(),
  notes: z.string().max(1e3).optional().nullable(),
  cost: z.number().min(0).optional().nullable(),
  supplier: z.string().max(200).optional().nullable(),
  purchaseDate: z.string().optional().nullable(),
  propertyId: z.string().optional().nullable(),
  unitId: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await prisma.inventoryItem.findUnique({
    where: { id: id },
    include: {
      property: { select: { id: true, name: true } },
      unit: { select: { id: true, unitNumber: true } },
    },
  });
  if (!s) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const u = await getActiveBrand();
  return u && (await d(id)) !== u
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(s);
});
export const PATCH = withErrorHandler(async function PATCH(e, { params }) {
  let n;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    n = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const u = R.safeParse(n);
  if (!u.success) {
    return NextResponse.json({ error: u.error.flatten() }, { status: 400 });
  }
  const p = await getActiveBrand();
  if (p && (await d(id)) !== p) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { cost, purchaseDate, ...w } = u.data;
  const f = await prisma.inventoryItem.update({
    where: { id: id },
    data: {
      ...w,
      ...(undefined !== cost ? { cost: cost != null ? cost : null } : {}),
      ...(undefined !== purchaseDate
        ? { purchaseDate: purchaseDate ? new Date(purchaseDate) : null }
        : {}),
    },
    include: {
      property: { select: { id: true, name: true } },
      unit: { select: { id: true, unitNumber: true } },
    },
  });
  return NextResponse.json(f);
});
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await getActiveBrand();
  return s && (await d(id)) !== s
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : (await prisma.inventoryItem.delete({ where: { id: id } }),
      NextResponse.json({ success: true }));
});
