// Reconstructed from the production build (module 847833).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET(e, { params }) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await prisma.bookingAccount.findUnique({
    where: { id: id },
    include: { reservations: true },
  });
  if (!s) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const u = s.reservations.filter((e) => e.status !== "CANCELLED");
  const d = u.reduce((e, t) => e + Number(t.totalAmount), 0);
  const c = u.reduce((e, t) => e + Number(t.commission), 0);
  const p = u
    .filter((e) => e.payoutStatus === "RECEIVED")
    .reduce((e, t) => e + Number(t.netPayout), 0);
  const h = u
    .filter((e) => e.payoutStatus === "PENDING")
    .reduce((e, t) => e + Number(t.netPayout), 0);
  const R = {};
  for (let e of u) {
    const t = e.checkIn.toISOString().slice(0, 7);
    if (!R[t]) {
      R[t] = { gross: 0, net: 0, bookings: 0 };
    }
    R[t].gross += Number(e.totalAmount);
    R[t].net += Number(e.netPayout);
    R[t].bookings += 1;
  }
  return NextResponse.json({
    data: {
      totalBookings: u.length,
      grossRevenue: d,
      totalFees: c,
      netReceived: p,
      pendingPayout: h,
      byMonth: R,
    },
  });
});
