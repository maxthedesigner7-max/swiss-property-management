// Reconstructed from the production build (module 988065).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = (searchParams.get("q") ?? "").trim();
  const o = await getActiveBrand();
  if (a.length < 2 || !o) {
    return NextResponse.json({
      tenants: [],
      properties: [],
      leases: [],
      payments: [],
      maintenance: [],
    });
  }
  const [u, d, c, p, h] = await Promise.all([
    prisma.tenant.findMany({
      where: {
        brand: o,
        OR: [
          { firstName: { contains: a, mode: "insensitive" } },
          { lastName: { contains: a, mode: "insensitive" } },
          { email: { contains: a, mode: "insensitive" } },
        ],
      },
      select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      take: 5,
    }),
    prisma.property.findMany({
      where: {
        brand: o,
        OR: [
          { name: { contains: a, mode: "insensitive" } },
          { street: { contains: a, mode: "insensitive" } },
        ],
      },
      select: { id: true, name: true, street: true, city: true },
      take: 5,
    }),
    prisma.lease.findMany({
      where: {
        unit: { property: { brand: o } },
        OR: [
          { tenant: { firstName: { contains: a, mode: "insensitive" } } },
          { tenant: { lastName: { contains: a, mode: "insensitive" } } },
        ],
      },
      select: {
        id: true,
        status: true,
        tenant: { select: { firstName: true, lastName: true } },
        unit: { select: { unitNumber: true, property: { select: { name: true } } } },
      },
      take: 5,
    }),
    prisma.payment.findMany({
      where: {
        lease: { unit: { property: { brand: o } } },
        OR: [
          { lease: { tenant: { firstName: { contains: a, mode: "insensitive" } } } },
          { lease: { tenant: { lastName: { contains: a, mode: "insensitive" } } } },
        ],
      },
      select: {
        id: true,
        amount: true,
        status: true,
        lease: {
          select: {
            tenant: { select: { firstName: true, lastName: true } },
            unit: { select: { unitNumber: true, property: { select: { name: true } } } },
          },
        },
      },
      take: 5,
    }),
    prisma.maintenanceRequest.findMany({
      where: {
        unit: { property: { brand: o } },
        OR: [
          { title: { contains: a, mode: "insensitive" } },
          { description: { contains: a, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        title: true,
        status: true,
        unit: { select: { unitNumber: true, property: { select: { name: true } } } },
      },
      take: 5,
    }),
  ]);
  return NextResponse.json({ tenants: u, properties: d, leases: c, payments: p, maintenance: h });
});
