// Reconstructed from the production build (module 537769).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { matchTransactions } from "@/lib/reconciliation";
const c = ["UNMATCHED", "MATCHED", "RECONCILED", "IGNORED"];
export async function GET(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const a = searchParams.get("status");
  const [s, d] = await Promise.all([
    prisma.bankTransaction.findMany({
      where: a && c.includes(a) ? { status: a } : {},
      include: {
        matchedPayment: {
          select: {
            id: true,
            amount: true,
            dueDate: true,
            lease: { select: { tenant: { select: { firstName: true, lastName: true } } } },
          },
        },
      },
      orderBy: { date: "desc" },
      take: 500,
    }),
    prisma.bankTransaction.groupBy({ by: ["status"], _count: true }),
  ]);
  const l = Object.fromEntries(d.map((e) => [e.status, e._count]));
  return NextResponse.json({ data: s, counts: l }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(e) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = new URL(e.url).searchParams.get("dryRun") === "1";
  const [a, d] = await Promise.all([
    prisma.bankTransaction.findMany({ where: { status: "UNMATCHED" } }),
    prisma.payment.findMany({
      where: { status: { in: ["PENDING", "OVERDUE", "PARTIAL"] } },
      select: { id: true, amount: true, dueDate: true, notes: true, method: true },
    }),
  ]);
  const l = d.map((e) => ({
    id: e.id,
    amount: Number(e.amount),
    dueDate: e.dueDate,
    note: e.notes,
  }));
  const u = matchTransactions(
    a.map((e) => ({ id: e.id, amount: Number(e.amount), date: e.date, reference: e.reference })),
    l,
  );
  const c = new Map(a.map((e) => [e.id, e]));
  const p = new Map(d.map((e) => [e.id, e]));
  const h = u.matches.filter((e) => e.confidence === "high");
  const m = u.matches.filter((e) => e.confidence !== "high");
  let f = 0;
  if (!t) {
    for (let e of h) {
      const t = c.get(e.transactionId);
      const a = p.get(e.paymentId);
      if (t && a) {
        await prisma.$transaction([
          prisma.bankTransaction.update({
            where: { id: e.transactionId },
            data: { status: "MATCHED", matchedPaymentId: e.paymentId },
          }),
          prisma.payment.update({
            where: { id: e.paymentId },
            data: {
              status: "PAID",
              paidDate: t.date,
              ...(a.method ? {} : { method: "BANK_TRANSFER" }),
            },
          }),
        ]);
        f++;
      }
    }
  }
  return NextResponse.json(
    {
      dryRun: t,
      appliedHighConfidence: t ? 0 : f,
      highConfidenceMatches: h,
      suggestions: m,
      unmatchedTransactions: u.unmatchedTransactionIds.length,
      unmatchedPayments: u.unmatchedPaymentIds.length,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export const dynamic = "force-dynamic";
