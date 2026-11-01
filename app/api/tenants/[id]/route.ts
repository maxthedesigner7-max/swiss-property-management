// Reconstructed from the production build (module 715035).
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const w = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().trim().toLowerCase().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  dateOfBirth: z.string().optional().nullable(),
  nationalId: z.string().optional().nullable(),
  emiratesId: z.string().optional().nullable(),
  nationality: z.string().optional().nullable(),
  emiratesIdCopy: z.string().optional().nullable(),
  emergencyContact: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  portalPassword: z.string().min(8).optional(),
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
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const o = await prisma.tenant.findUnique({
    where: { id: id },
    include: {
      leases: {
        include: {
          unit: { include: { property: true } },
          payments: { orderBy: { dueDate: "desc" }, take: 5 },
        },
        orderBy: { startDate: "desc" },
      },
      documents: true,
    },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const l = await getActiveBrand();
  if (l && o.brand !== l) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { portalPassword, ...c } = o;
  return NextResponse.json({ ...c, hasPortalAccess: !!portalPassword });
});
export const PATCH = withErrorHandler(async function PATCH(e, { params }) {
  let a;
  let o;
  const c = await getServerSession(authOptions);
  if (!c) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    a = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const f = w.safeParse(a);
  if (!f.success) {
    return NextResponse.json({ error: f.error.flatten() }, { status: 400 });
  }
  const R = await prisma.tenant.findUnique({ where: { id: id }, select: { brand: true } });
  if (!R) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const m = await getActiveBrand();
  if (m && R.brand !== m) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { dateOfBirth, portalPassword, ...y } = f.data;
  if (portalPassword) {
    const e = y.email;
    const t =
      undefined === e
        ? await prisma.tenant.findUnique({ where: { id: id }, select: { email: true } })
        : null;
    if (!(undefined !== e ? e : t?.email)) {
      return NextResponse.json(
        { error: "Add an email address to this tenant before setting a portal password." },
        { status: 400 },
      );
    }
    o = await bcrypt.hash(portalPassword, 10);
  }
  const N = await prisma.tenant.update({
    where: { id: id },
    data: {
      ...y,
      ...(undefined !== dateOfBirth
        ? { dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null }
        : {}),
      ...(undefined !== o ? { portalPassword: o } : {}),
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      dateOfBirth: true,
      emiratesId: true,
      nationality: true,
      emiratesIdCopy: true,
      emergencyContact: true,
      companyName: true,
      billingAddress: true,
      trn: true,
      notes: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  try {
    await logAudit("UPDATE", "Tenant", id, c.user.id, c.user.name, {
      name: `${N.firstName} ${N.lastName}`,
    });
  } catch {}
  return NextResponse.json({ ...N, hasPortalAccess: !!o || !!y });
});
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  const a = await getServerSession(authOptions);
  if (!a) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const u = await prisma.tenant.findUnique({ where: { id: id }, select: { brand: true } });
  if (!u) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const c = await getActiveBrand();
  if (c && u.brand !== c) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await prisma.tenant.delete({ where: { id: id } });
  try {
    await logAudit("DELETE", "Tenant", id, a.user.id, a.user.name);
  } catch {}
  return NextResponse.json({ success: true });
});
