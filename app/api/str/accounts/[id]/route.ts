// Reconstructed from the production build (module 98507).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = z.object({
  name: z.string().min(1).optional(),
  channel: z.enum(["BOOKING_COM", "AIRBNB", "DIRECT"]).optional(),
  accountEmail: z.string().email().optional().nullable(),
  hotelId: z.string().optional(),
  commissionRate: z.number().min(0).max(1).optional(),
  nightlyRate: z.number().positive().optional().nullable(),
  unitId: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await prisma.bookingAccount.findUnique({
    where: { id: id },
    include: {
      unit: { include: { property: true } },
      reservations: { orderBy: { checkIn: "desc" } },
    },
  });
  return s
    ? NextResponse.json({ data: s })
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
  const u = await prisma.bookingAccount.update({
    where: { id: id },
    data: l.data,
    include: { unit: { include: { property: true } } },
  });
  return NextResponse.json({ data: u });
});
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  await prisma.bookingAccount.delete({ where: { id: id } });
  return NextResponse.json({ success: true });
});
