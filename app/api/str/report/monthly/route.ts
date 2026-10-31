// Reconstructed from the production build (module 292625).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const n = new Date();
  const s = parseInt(searchParams.get("month") ?? String(n.getMonth() + 1), 10);
  const u = parseInt(searchParams.get("year") ?? String(n.getFullYear()), 10);
  const l = new Date(u, s - 1, 1);
  const d = new Date(u, s, 0, 23, 59, 59, 999);
  const c = await prisma.bookingReservation.findMany({
    where: { checkIn: { gte: l, lte: d }, status: { not: "CANCELLED" } },
    include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
    orderBy: [{ bookingAccountId: "asc" }, { checkIn: "asc" }],
  });
  const p = new Map();
  for (let e of c) {
    const t = e.bookingAccount;
    if (!p.has(t.id)) {
      const e = t.unit ? `${t.unit.property?.name ?? ""} / Unit ${t.unit.unitNumber}` : "—";
      p.set(t.id, {
        accountId: t.id,
        accountName: t.name,
        channel: t.channel,
        unitLabel: e,
        reservations: [],
        grossRevenue: 0,
        totalFees: 0,
        netReceived: 0,
        pendingPayout: 0,
      });
    }
    const n = p.get(t.id);
    const a = Math.round((new Date(e.checkOut).getTime() - new Date(e.checkIn).getTime()) / 864e5);
    const r = Number(e.totalAmount);
    const o = Number(e.commission);
    const i = Number(e.netPayout);
    n.reservations.push({
      id: e.id,
      bookingRef: e.bookingRef,
      guestName: e.guestName,
      checkIn: e.checkIn.toISOString().slice(0, 10),
      checkOut: e.checkOut.toISOString().slice(0, 10),
      nights: a,
      totalAmount: r,
      commission: o,
      netPayout: i,
      payoutStatus: e.payoutStatus,
      status: e.status,
    });
    n.grossRevenue += r;
    n.totalFees += o;
    if (e.payoutStatus === "RECEIVED") {
      n.netReceived += i;
    } else {
      n.pendingPayout += i;
    }
  }
  const h = Array.from(p.values());
  const R = h.reduce(
    (e, t) => ({
      grossRevenue: e.grossRevenue + t.grossRevenue,
      totalFees: e.totalFees + t.totalFees,
      netReceived: e.netReceived + t.netReceived,
      pendingPayout: e.pendingPayout + t.pendingPayout,
      reservationCount: e.reservationCount + t.reservations.length,
    }),
    { grossRevenue: 0, totalFees: 0, netReceived: 0, pendingPayout: 0, reservationCount: 0 },
  );
  return NextResponse.json({ month: s, year: u, accounts: h, totals: R });
});
