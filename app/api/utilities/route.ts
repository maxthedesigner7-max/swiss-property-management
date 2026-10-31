// Reconstructed from the production build (module 263406).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = z.object({
  unitId: z.string().min(1),
  type: z.enum(["DEWA", "FEWA", "SEWA", "COOLING", "WATER", "GAS", "INTERNET", "OTHER"]),
  accountNumber: z.string().optional().nullable(),
  providerName: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("unitId");
  const o = await getActiveBrand();
  if (!o) {
    return NextResponse.json([]);
  }
  const l = await prisma.utility.findMany({
    where: { ...(a ? { unitId: a } : {}), unit: { property: { brand: o } } },
    include: { unit: { include: { property: true } }, bills: { orderBy: { billDate: "desc" } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(l);
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  const a = await getServerSession(authOptions);
  if (!a) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const o = h.safeParse(t);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const d = await getActiveBrand();
  const c = await prisma.unit.findUnique({
    where: { id: o.data.unitId },
    select: { property: { select: { brand: true } } },
  });
  if (!c || (d && c.property.brand !== d)) {
    return NextResponse.json({ error: "Unit not found" }, { status: 404 });
  }
  const p = await prisma.utility.create({
    data: o.data,
    include: { unit: { include: { property: true } }, bills: true },
  });
  try {
    await logAudit("CREATE", "Utility", p.id, a.user.id, a.user.name, {
      unitId: p.unitId,
      type: p.type,
    });
  } catch (e) {
    console.error("[audit] Failed to log Utility CREATE:", e);
  }
  return NextResponse.json(p, { status: 201 });
});
