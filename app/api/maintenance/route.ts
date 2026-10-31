// Reconstructed from the production build (module 918612).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = z.object({
  unitId: z.string(),
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).default("OPEN"),
  category: z.enum(["PLUMBING", "ELECTRICAL", "HVAC", "STRUCTURAL", "APPLIANCE", "OTHER"]),
  assignedTo: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("status");
  const o = searchParams.get("priority");
  const u = searchParams.get("unitId");
  const d = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const c = await getActiveBrand();
  if (!c) {
    return NextResponse.json({ data: [], total: 0, page: d, pageSize: 100 });
  }
  const p = {
    unit: { property: { brand: c } },
    ...(a ? { status: a } : {}),
    ...(o ? { priority: o } : {}),
    ...(u ? { unitId: u } : {}),
  };
  const [R, h] = await Promise.all([
    prisma.maintenanceRequest.findMany({
      where: p,
      include: { unit: { include: { property: true } } },
      // id breaks ties so paging never repeats or skips rows that share a value.
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (d - 1) * 100,
      take: 100,
    }),
    prisma.maintenanceRequest.count({ where: p }),
  ]);
  return NextResponse.json({ data: R, total: h, page: d, pageSize: 100 });
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const a = p.safeParse(t);
  if (!a.success) {
    return NextResponse.json({ error: a.error.flatten() }, { status: 400 });
  }
  const o = await getActiveBrand();
  const u = await prisma.unit.findUnique({
    where: { id: a.data.unitId },
    select: { property: { select: { brand: true } } },
  });
  if (!u || (o && u.property.brand !== o)) {
    return NextResponse.json({ error: "Unit not found" }, { status: 404 });
  }
  const d = await prisma.maintenanceRequest.create({ data: a.data });
  return NextResponse.json(d, { status: 201 });
});
