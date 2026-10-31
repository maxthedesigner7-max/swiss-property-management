// Reconstructed from the production build (module 717805).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const c = z.object({
  name: z.string().min(1),
  channel: z.enum(["BOOKING_COM", "AIRBNB", "DIRECT"]),
  accountEmail: z.string().email().optional().nullable(),
  hotelId: z.string().optional().default(""),
  commissionRate: z.number().min(0).max(1).default(0.15),
  nightlyRate: z.number().positive().optional().nullable(),
  unitId: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("unitId");
  const s = (
    await prisma.bookingAccount.findMany({
      where: a ? { unitId: a } : {},
      include: {
        unit: { include: { property: true } },
        reservations: {
          select: {
            id: true,
            totalAmount: true,
            commission: true,
            netPayout: true,
            payoutStatus: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })
  ).map((e) => {
    const t = e.reservations.filter((e) => e.status !== "CANCELLED");
    const a = t.reduce((e, t) => e + Number(t.totalAmount), 0);
    const n = t.reduce((e, t) => e + Number(t.commission), 0);
    const r = t
      .filter((e) => e.payoutStatus === "RECEIVED")
      .reduce((e, t) => e + Number(t.netPayout), 0);
    const o = t
      .filter((e) => e.payoutStatus === "PENDING")
      .reduce((e, t) => e + Number(t.netPayout), 0);
    return {
      ...e,
      nightlyRate: e.nightlyRate ? Number(e.nightlyRate) : null,
      summary: {
        totalBookings: t.length,
        grossRevenue: a,
        totalFees: n,
        netReceived: r,
        pendingPayout: o,
      },
    };
  });
  return NextResponse.json({ data: s });
});
export const POST = withErrorHandler(async function POST(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await e.json();
  const a = c.safeParse(t);
  if (!a.success) {
    return NextResponse.json({ error: a.error.flatten() }, { status: 400 });
  }
  const s = await prisma.bookingAccount.create({
    data: {
      name: a.data.name,
      channel: a.data.channel,
      accountEmail: a.data.accountEmail ?? null,
      hotelId: a.data.hotelId ?? "",
      commissionRate: a.data.commissionRate,
      nightlyRate: a.data.nightlyRate ?? null,
      unitId: a.data.unitId ?? null,
      notes: a.data.notes ?? null,
    },
    include: { unit: { include: { property: true } } },
  });
  return NextResponse.json({ data: s }, { status: 201 });
});
