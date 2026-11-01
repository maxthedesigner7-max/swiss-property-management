// Reconstructed from the production build (module 537743).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const h = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().trim().toLowerCase().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  dateOfBirth: z.string().optional().nullable(),
  nationalId: z.string().optional().nullable(),
  emiratesId: z.string().optional().nullable(),
  nationality: z.string().optional().nullable(),
  emiratesIdCopy: z.string().optional().nullable(),
  emergencyContact: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  // Tax invoice billing details (commercial tenants).
  companyName: z.string().trim().max(200).optional().nullable(),
  billingAddress: z.string().trim().max(300).optional().nullable(),
  trn: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((value) => (value ? value.replace(/[\s-]/g, "") : value))
    .refine((value) => !value || /^\d{15}$/.test(value), "A TRN has 15 digits"),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("search");
  const o = searchParams.get("compare") === "1";
  const l = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const d = (l - 1) * 50;
  const c = await getActiveBrand();
  if (!c) {
    return NextResponse.json({ data: [], total: 0, page: l, pageSize: 50, comparison: null });
  }
  const p = {
    brand: c,
    ...(a
      ? {
          OR: [
            { firstName: { contains: a, mode: "insensitive" } },
            { lastName: { contains: a, mode: "insensitive" } },
            { email: { contains: a, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [h, m] = await Promise.all([
    prisma.tenant.findMany({
      where: p,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        dateOfBirth: true,
        nationalId: true,
        emiratesId: true,
        nationality: true,
        emiratesIdCopy: true,
        emergencyContact: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
        leases: {
          where: { status: "ACTIVE" },
          include: {
            unit: { include: { property: true } },
            payments: { orderBy: { dueDate: "desc" }, take: 1, select: { status: true } },
          },
        },
      },
      // id breaks ties so paging never repeats or skips rows that share a value.
      orderBy: [{ lastName: "asc" }, { id: "asc" }],
      skip: d,
      take: 50,
    }),
    prisma.tenant.count({ where: p }),
  ]);
  let g = null;
  if (o) {
    const e = new Date();
    const t = new Date(e.getFullYear(), e.getMonth(), 1);
    const a = new Date(e.getFullYear(), e.getMonth() - 1, 1);
    const n = new Date(a.getTime() + 5184e6);
    const [r, i, o] = await Promise.all([
      prisma.tenant.count({ where: { brand: c, createdAt: { lt: t } } }),
      prisma.tenant.count({
        where: {
          brand: c,
          createdAt: { lt: t },
          leases: { some: { status: "ACTIVE", startDate: { lt: t } } },
        },
      }),
      prisma.tenant.count({
        where: { brand: c, leases: { some: { status: "ACTIVE", endDate: { gte: a, lte: n } } } },
      }),
    ]);
    g = { totalTenants: r, activeLeases: i, expiringSoon: o };
  }
  return NextResponse.json({ data: h, total: m, page: l, pageSize: 50, comparison: g });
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
  const { dateOfBirth, ...c } = o.data;
  const p = await getActiveBrand();
  const m = await prisma.tenant.create({
    data: {
      ...c,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      brand: p ?? "SWISS_PROPERTIES",
    },
  });
  try {
    await logAudit("CREATE", "Tenant", m.id, a.user.id, a.user.name, {
      name: `${m.firstName} ${m.lastName}`,
    });
  } catch (e) {
    console.error("[audit] Failed to log Tenant CREATE:", e);
  }
  return NextResponse.json(m, { status: 201 });
});
