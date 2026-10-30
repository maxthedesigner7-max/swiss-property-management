// Reconstructed from the production build (module 320384).
import { format } from "date-fns";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { BUCKET_LABELS, bucketArrears } from "@/lib/arrears";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { arrearsWhere, balanceOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
function m(e) {
  if (e == null) {
    return "";
  }
  const t = String(e);
  return t.includes(",") || t.includes('"') || t.includes("\n") ? `"${t.replace(/"/g, '""')}"` : t;
}
function h(...e) {
  return e.map(m).join(",");
}
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const n = searchParams.get("propertyId") ?? "all";
  const i = searchParams.get("format") ?? "json";
  const p = await getActiveBrand();
  if (!p) {
    return NextResponse.json(bucketArrears([], new Date()), {
      headers: { "Cache-Control": "no-store" },
    });
  }
  if (n && n !== "all") {
    const e = await prisma.property.findUnique({ where: { id: n }, select: { brand: true } });
    if (!e || e.brand !== p) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
  }
  const now = new Date();
  const m = (
    await prisma.payment.findMany({
      where: {
        ...arrearsWhere(now),
        lease: { unit: { property: n && n !== "all" ? { id: n } : { brand: p } } },
      },
      include: {
        lease: {
          include: {
            tenant: { select: { id: true, firstName: true, lastName: true } },
            unit: { select: { unitNumber: true, property: { select: { id: true, name: true } } } },
          },
        },
      },
      orderBy: { dueDate: "asc" },
    })
  ).map((e) => ({
    paymentId: e.id,
    outstanding: balanceOf(e),
    dueDate: e.dueDate,
    status: e.status,
    leaseId: e.leaseId,
    tenantId: e.lease.tenant.id,
    tenantName: `${e.lease.tenant.firstName} ${e.lease.tenant.lastName}`,
    propertyId: e.lease.unit.property.id,
    propertyName: e.lease.unit.property.name,
    unitNumber: e.lease.unit.unitNumber,
  }));
  const f = bucketArrears(
    m.filter((e) => e.outstanding > 0),
    now,
  );
  if (i === "csv") {
    const e = h(
      "Tenant",
      "Property",
      "Unit",
      "Due date",
      "Days overdue",
      "Aging bucket",
      "Status",
      "Outstanding (AED)",
    );
    const t = f.rows.map((e) =>
      h(
        e.tenantName,
        e.propertyName,
        e.unitNumber,
        format(e.dueDate, "yyyy-MM-dd"),
        e.daysOverdue,
        BUCKET_LABELS[e.bucket],
        e.status,
        e.outstanding.toFixed(2),
      ),
    );
    const n = [e, ...t].join("\n");
    return new NextResponse(n, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="arrears-aging-${format(new Date(), "yyyy-MM-dd")}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }
  return NextResponse.json(f, { headers: { "Cache-Control": "no-store" } });
});
export const dynamic = "force-dynamic";
