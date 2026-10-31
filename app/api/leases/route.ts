// Reconstructed from the production build (module 836525).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { billRowsWithVat, buildPaymentSchedule, installmentsPerYearSchema } from "@/lib/payment-schedule";
import { getCompany } from "@/lib/company";
import { VAT_BRAND, rateFor } from "@/lib/vat";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const m = z
  .object({
    tenantId: z.string(),
    unitId: z.string(),
    startDate: z.string(),
    endDate: z.string().optional().nullable(),
    rentAmount: z.number().positive().max(1e7),
    depositAmount: z.number().positive().max(1e7).optional().nullable(),
    depositPaid: z.boolean().default(false),
    vatRate: z.number().min(0).max(0.25).default(0),
    // Older clients send only vatRate: a rate above 0 means standard rated.
    vatTreatment: z.enum(["EXEMPT", "STANDARD", "ZERO_RATED"]).optional(),
    lateFeePercent: z.number().min(0).max(1).optional().nullable(),
    lateFeeGraceDays: z.number().int().min(0).max(60).optional().nullable(),
    status: z.enum(["ACTIVE", "EXPIRED", "TERMINATED"]).default("ACTIVE"),
    installmentsPerYear: installmentsPerYearSchema.default(12),
  })
  .refine((e) => e.endDate || e.installmentsPerYear === 12, {
    message: "installmentsPerYear only applies to a fixed-term lease (endDate required)",
    path: ["installmentsPerYear"],
  });
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("status");
  const l = searchParams.get("tenantId");
  const o = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const u = await getActiveBrand();
  if (!u) {
    return NextResponse.json({ data: [], total: 0, page: o, pageSize: 100 });
  }
  const c = {
    unit: { property: { brand: u } },
    ...(a ? { status: a } : {}),
    ...(l ? { tenantId: l } : {}),
  };
  const [p, h] = await Promise.all([
    prisma.lease.findMany({
      where: c,
      select: {
        id: true,
        status: true,
        startDate: true,
        endDate: true,
        rentAmount: true,
        depositAmount: true,
        depositPaid: true,
        vatRate: true,
        vatTreatment: true,
        installmentsPerYear: true,
        tenantId: true,
        unitId: true,
        createdAt: true,
        tenant: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        unit: { include: { property: true } },
      },
      // id breaks ties so paging never repeats or skips rows that share a value.
      orderBy: [{ startDate: "desc" }, { id: "asc" }],
      skip: (o - 1) * 100,
      take: 100,
    }),
    prisma.lease.count({ where: c }),
  ]);
  return NextResponse.json({ data: p, total: h, page: o, pageSize: 100 });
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
  const l = m.safeParse(t);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  const { startDate, endDate, vatTreatment: requestedTreatment, ...h } = l.data;
  let vatTreatment = requestedTreatment ?? (h.vatRate > 0 ? "STANDARD" : "EXEMPT");
  if (endDate && new Date(startDate) >= new Date(endDate)) {
    return NextResponse.json({ error: "startDate must be before endDate" }, { status: 400 });
  }
  const w = await getActiveBrand();
  const [f, g] = await Promise.all([
    prisma.unit.findUnique({
      where: { id: h.unitId },
      select: { property: { select: { brand: true } } },
    }),
    prisma.tenant.findUnique({ where: { id: h.tenantId }, select: { brand: true } }),
  ]);
  if (!f || (w && f.property.brand !== w)) {
    return NextResponse.json({ error: "Unit not found" }, { status: 404 });
  }
  if (!g || (w && g.brand !== w)) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }
  // Only Swiss Properties is VAT registered: Swiss Homes leases never carry VAT.
  if (f.property.brand !== VAT_BRAND) {
    vatTreatment = "EXEMPT";
  }
  h.vatRate = rateFor(vatTreatment, await getCompany(), h.vatRate);
  if (await prisma.lease.findFirst({ where: { unitId: h.unitId, status: "ACTIVE" } })) {
    return NextResponse.json({ error: "Unit already has an active lease" }, { status: 409 });
  }
  const R = await prisma.$transaction(async (e) => {
    const t = await e.lease.create({
      data: { ...h, vatTreatment, startDate: new Date(startDate), endDate: endDate ? new Date(endDate) : null },
    });
    await e.unit.update({ where: { id: h.unitId }, data: { status: "OCCUPIED" } });
    const a = await e.payment.count({ where: { leaseId: t.id } });
    if (a === 0) {
      const a = buildPaymentSchedule(
        t.id,
        new Date(startDate),
        endDate ? new Date(endDate) : null,
        h.rentAmount,
        { installmentsPerYear: h.installmentsPerYear },
      );
      if (a.length > 0) {
        await e.payment.createMany({ data: await billRowsWithVat(a, { ...t, brand: f.property.brand }, e), skipDuplicates: true });
      }
    }
    return t;
  });
  try {
    await logAudit("CREATE", "Lease", R.id, a.user.id, a.user.name, {
      tenantId: R.tenantId,
      unitId: R.unitId,
    });
  } catch (e) {
    console.error("[audit] Failed to log Lease CREATE:", e);
  }
  return NextResponse.json(R, { status: 201 });
});
