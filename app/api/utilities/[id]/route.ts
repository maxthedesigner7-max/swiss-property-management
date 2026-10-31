// Reconstructed from the production build (module 807759).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const R = z.object({
  type: z.enum(["DEWA", "FEWA", "SEWA", "COOLING", "WATER", "GAS", "INTERNET", "OTHER"]).optional(),
  accountNumber: z.string().optional().nullable(),
  providerName: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.utility.findUnique({
    where: { id: id },
    include: { unit: { include: { property: true } }, bills: { orderBy: { billDate: "desc" } } },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const l = await getActiveBrand();
  return l && o.unit.property.brand !== l
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(o);
});
export const PATCH = withErrorHandler(async function PATCH(e, { params }) {
  let a;
  const o = await getServerSession(authOptions);
  if (!o) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const c = R.safeParse(a);
  if (!c.success) {
    return NextResponse.json({ error: c.error.flatten() }, { status: 400 });
  }
  const h = await prisma.utility.findUnique({
    where: { id: id },
    select: { unit: { select: { property: { select: { brand: true } } } } },
  });
  if (!h) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const f = await getActiveBrand();
  if (f && h.unit.property.brand !== f) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const w = await prisma.utility.update({
    where: { id: id },
    data: c.data,
    include: { unit: { include: { property: true } }, bills: true },
  });
  try {
    await logAudit("UPDATE", "Utility", id, o.user.id, o.user.name, c.data);
  } catch (e) {
    console.error("[audit] Failed to log Utility UPDATE:", e);
  }
  return NextResponse.json(w);
});
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  const a = await getServerSession(authOptions);
  if (!a) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const d = await prisma.utility.findUnique({
    where: { id: id },
    select: {
      type: true,
      unitId: true,
      unit: { select: { property: { select: { brand: true } } } },
    },
  });
  if (!d) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const c = await getActiveBrand();
  if (c && d.unit.property.brand !== c) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.utility.delete({ where: { id: id } });
  try {
    await logAudit("DELETE", "Utility", id, a.user.id, a.user.name, {
      unitId: d.unitId,
      type: d.type,
    });
  } catch (e) {
    console.error("[audit] Failed to log Utility DELETE:", e);
  }
  return NextResponse.json({ success: true });
});
