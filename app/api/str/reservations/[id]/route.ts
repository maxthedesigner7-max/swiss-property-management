// Reconstructed from the production build (module 779138).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = z.object({
  guestName: z.string().min(1).optional(),
  guestEmail: z.string().email().optional().nullable(),
  guestPhone: z.string().optional().nullable(),
  guestCount: z.number().int().min(1).optional(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  totalAmount: z.number().positive().optional(),
  commission: z.number().min(0).optional(),
  netPayout: z.number().min(0).optional(),
  payoutDate: z.string().optional().nullable(),
  payoutStatus: z.enum(["PENDING", "RECEIVED"]).optional(),
  status: z.enum(["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED", "NO_SHOW"]).optional(),
  notes: z.string().optional().nullable(),
  parkingCardIssued: z.boolean().optional(),
  parkingCardNumber: z.string().optional().nullable(),
  parkingPlotNumber: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await prisma.bookingReservation.findUnique({
    where: { id: id },
    include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
  });
  return s
    ? NextResponse.json({
        data: {
          ...s,
          totalAmount: Number(s.totalAmount),
          commission: Number(s.commission),
          netPayout: Number(s.netPayout),
        },
      })
    : NextResponse.json({ error: "Not found" }, { status: 404 });
});
export const PATCH = withErrorHandler(async function PATCH(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await e.json();
  const l = p.safeParse(s);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  const u = { ...l.data };
  if (l.data.checkIn) {
    u.checkIn = new Date(l.data.checkIn);
  }
  if (l.data.checkOut) {
    u.checkOut = new Date(l.data.checkOut);
  }
  if ("payoutDate" in l.data) {
    u.payoutDate = l.data.payoutDate ? new Date(l.data.payoutDate) : null;
  }
  const c = await prisma.bookingReservation.update({
    where: { id: id },
    data: u,
    include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
  });
  return NextResponse.json({
    data: {
      ...c,
      totalAmount: Number(c.totalAmount),
      commission: Number(c.commission),
      netPayout: Number(c.netPayout),
    },
  });
});
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  await prisma.bookingReservation.delete({ where: { id: id } });
  return NextResponse.json({ success: true });
});
