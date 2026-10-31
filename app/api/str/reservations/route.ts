// Reconstructed from the production build (module 319006).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const c = z.object({
  bookingAccountId: z.string(),
  bookingRef: z.string().min(1),
  guestName: z.string().min(1),
  guestEmail: z.string().email().optional().nullable(),
  guestPhone: z.string().optional().nullable(),
  guestCount: z.number().int().min(1).default(1),
  checkIn: z.string(),
  checkOut: z.string(),
  totalAmount: z.number().positive(),
  commission: z.number().min(0),
  netPayout: z.number().min(0),
  payoutDate: z.string().optional().nullable(),
  payoutStatus: z.enum(["PENDING", "RECEIVED"]).default("PENDING"),
  status: z
    .enum(["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED", "NO_SHOW"])
    .default("CONFIRMED"),
  notes: z.string().optional().nullable(),
  parkingCardIssued: z.boolean().default(false),
  parkingCardNumber: z.string().optional().nullable(),
  parkingPlotNumber: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("accountId");
  const s = searchParams.get("status");
  const u = searchParams.get("payoutStatus");
  const l = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const d = {};
  if (a) {
    d.bookingAccountId = a;
  }
  if (s) {
    d.status = s;
  }
  if (u) {
    d.payoutStatus = u;
  }
  const [c, p] = await Promise.all([
    prisma.bookingReservation.findMany({
      where: d,
      include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
      // id breaks ties so paging never repeats or skips rows that share a value.
      orderBy: [{ checkIn: "desc" }, { id: "asc" }],
      skip: (l - 1) * 50,
      take: 50,
    }),
    prisma.bookingReservation.count({ where: d }),
  ]);
  return NextResponse.json({
    data: c.map((e) => ({
      ...e,
      totalAmount: Number(e.totalAmount),
      commission: Number(e.commission),
      netPayout: Number(e.netPayout),
    })),
    total: p,
    page: l,
    pageSize: 50,
  });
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
  if (!(await prisma.bookingAccount.findUnique({ where: { id: a.data.bookingAccountId } }))) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }
  const s = await prisma.bookingReservation.create({
    data: {
      bookingAccountId: a.data.bookingAccountId,
      bookingRef: a.data.bookingRef,
      guestName: a.data.guestName,
      guestEmail: a.data.guestEmail ?? null,
      guestPhone: a.data.guestPhone ?? null,
      guestCount: a.data.guestCount,
      checkIn: new Date(a.data.checkIn),
      checkOut: new Date(a.data.checkOut),
      totalAmount: a.data.totalAmount,
      commission: a.data.commission,
      netPayout: a.data.netPayout,
      payoutDate: a.data.payoutDate ? new Date(a.data.payoutDate) : null,
      payoutStatus: a.data.payoutStatus,
      status: a.data.status,
      notes: a.data.notes ?? null,
      parkingCardIssued: a.data.parkingCardIssued,
      parkingCardNumber: a.data.parkingCardNumber ?? null,
      parkingPlotNumber: a.data.parkingPlotNumber ?? null,
    },
    include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
  });
  return NextResponse.json(
    {
      data: {
        ...s,
        totalAmount: Number(s.totalAmount),
        commission: Number(s.commission),
        netPayout: Number(s.netPayout),
      },
    },
    { status: 201 },
  );
});
