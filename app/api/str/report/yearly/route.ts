// Reconstructed from the production build (module 919017).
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
  const n = parseInt(searchParams.get("year") ?? String(new Date().getFullYear()), 10);
  const i = new Date(n, 0, 1);
  const l = new Date(n, 11, 31, 23, 59, 59, 999);
  const u = await prisma.bookingReservation.findMany({
    where: { checkIn: { gte: i, lte: l }, status: { not: "CANCELLED" } },
    include: { bookingAccount: { include: { unit: { include: { property: true } } } } },
    orderBy: [{ bookingAccountId: "asc" }, { checkIn: "asc" }],
  });
  const d = new Map();
  for (let e of u) {
    const t = e.bookingAccount;
    if (!d.has(t.id)) {
      const e = t.unit ? `${t.unit.property?.name ?? ""} / Unit ${t.unit.unitNumber}` : "—";
      d.set(t.id, {
        accountId: t.id,
        accountName: t.name,
        channel: t.channel,
        unitLabel: e,
        months: Array.from({ length: 12 }, () => ({
          gross: 0,
          fees: 0,
          net: 0,
          received: 0,
          pending: 0,
          count: 0,
        })),
      });
    }
    const n = d.get(t.id);
    const r = new Date(e.checkIn).getMonth();
    const a = Number(e.totalAmount);
    const o = Number(e.commission);
    const s = Number(e.netPayout);
    n.months[r].gross += a;
    n.months[r].fees += o;
    n.months[r].net += s;
    n.months[r].count += 1;
    if (e.payoutStatus === "RECEIVED") {
      n.months[r].received += s;
    } else {
      n.months[r].pending += s;
    }
  }
  const c = Array.from(d.values()).map((e) => ({
    ...e,
    yearTotals: e.months.reduce(
      (e, t) => ({
        gross: e.gross + t.gross,
        fees: e.fees + t.fees,
        net: e.net + t.net,
        received: e.received + t.received,
        pending: e.pending + t.pending,
        count: e.count + t.count,
      }),
      { gross: 0, fees: 0, net: 0, received: 0, pending: 0, count: 0 },
    ),
  }));
  const p = Array.from({ length: 12 }, (e, t) =>
    c.reduce(
      (e, n) => ({
        gross: e.gross + n.months[t].gross,
        fees: e.fees + n.months[t].fees,
        net: e.net + n.months[t].net,
        received: e.received + n.months[t].received,
        pending: e.pending + n.months[t].pending,
        count: e.count + n.months[t].count,
      }),
      { gross: 0, fees: 0, net: 0, received: 0, pending: 0, count: 0 },
    ),
  );
  const h = p.reduce(
    (e, t) => ({
      gross: e.gross + t.gross,
      fees: e.fees + t.fees,
      net: e.net + t.net,
      received: e.received + t.received,
      pending: e.pending + t.pending,
      count: e.count + t.count,
    }),
    { gross: 0, fees: 0, net: 0, received: 0, pending: 0, count: 0 },
  );
  return NextResponse.json({ year: n, accounts: c, monthlyTotals: p, grandTotal: h });
});
