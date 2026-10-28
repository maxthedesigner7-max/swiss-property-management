// Reconstructed from the production build (module 685790).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { scoreTenantRisk } from "@/lib/tenant-risk";
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("tier");
  const o = searchParams.get("propertyId") ?? "all";
  const d = await getActiveBrand();
  if (!d) {
    return NextResponse.json(
      { data: [], summary: { HIGH: 0, MEDIUM: 0, LOW: 0 }, total: 0 },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  if (o && o !== "all") {
    const e = await prisma.property.findUnique({ where: { id: o }, select: { brand: true } });
    if (!e || e.brand !== d) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const p = await prisma.lease.findMany({
    where: { status: "ACTIVE", unit: { property: o && o !== "all" ? { id: o } : { brand: d } } },
    select: {
      id: true,
      tenant: { select: { id: true, firstName: true, lastName: true, phone: true } },
      unit: { select: { unitNumber: true, property: { select: { id: true, name: true } } } },
      payments: { select: { status: true, dueDate: true, paidDate: true, amount: true } },
    },
  });
  const c = new Date();
  const h = p.map((e) => {
    const t = scoreTenantRisk(
      e.payments.map((e) => ({
        status: e.status,
        dueDate: e.dueDate,
        paidDate: e.paidDate,
        amount: Number(e.amount),
      })),
      c,
    );
    return {
      leaseId: e.id,
      tenant: {
        id: e.tenant.id,
        name: `${e.tenant.firstName} ${e.tenant.lastName}`,
        phone: e.tenant.phone,
      },
      property: e.unit.property.name,
      unitNumber: e.unit.unitNumber,
      ...t,
    };
  });
  const m = a ? h.filter((e) => e.tier === a) : h;
  m.sort((e, t) => t.score - e.score);
  const R = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (let e of h) {
    R[e.tier]++;
  }
  return NextResponse.json(
    { data: m, summary: R, total: h.length },
    { headers: { "Cache-Control": "no-store" } },
  );
});
export const dynamic = "force-dynamic";
