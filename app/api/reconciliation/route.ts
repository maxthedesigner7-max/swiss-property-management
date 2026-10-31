import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { recordMoneyReceived } from "@/lib/payment-recording";
import { balanceOf } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { matchTransactions } from "@/lib/reconciliation";
import { withErrorHandler } from "@/lib/api-handler";
const transactionStatuses = ["UNMATCHED", "MATCHED", "RECONCILED", "IGNORED"];
export const GET = withErrorHandler(async function GET(request) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const [transactions, statusCounts] = await Promise.all([
    prisma.bankTransaction.findMany({
      where: status && transactionStatuses.includes(status) ? { status: status } : {},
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
  const counts = Object.fromEntries(statusCounts.map((group) => [group.status, group._count]));
  return NextResponse.json({ data: transactions, counts: counts }, { headers: { "Cache-Control": "no-store" } });
});
/**
 * Matches unmatched bank transactions to unpaid payments. High-confidence matches
 * (amount and reference) are recorded as money received unless ?dryRun=1; the
 * rest come back as suggestions.
 */
export const POST = withErrorHandler(async function POST(request) {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const dryRun = new URL(request.url).searchParams.get("dryRun") === "1";
  const [transactions, unpaidPayments] = await Promise.all([
    prisma.bankTransaction.findMany({ where: { status: "UNMATCHED" } }),
    prisma.payment.findMany({
      where: { status: { in: ["PENDING", "OVERDUE", "PARTIAL"] } },
      select: { id: true, amount: true, amountPaid: true, status: true, dueDate: true, notes: true, method: true },
    }),
  ]);
  const result = matchTransactions(
    transactions.map((transaction) => ({
      id: transaction.id,
      amount: Number(transaction.amount),
      date: transaction.date,
      reference: transaction.reference,
    })),
    unpaidPayments.map((payment) => ({
      id: payment.id,
      amount: balanceOf(payment),
      dueDate: payment.dueDate,
      note: payment.notes,
    })),
  );
  const transactionsById = new Map(transactions.map((transaction) => [transaction.id, transaction]));
  const paymentsById = new Map(unpaidPayments.map((payment) => [payment.id, payment]));
  const highConfidence = result.matches.filter((match) => match.confidence === "high");
  const suggestions = result.matches.filter((match) => match.confidence !== "high");
  let applied = 0;
  if (!dryRun) {
    for (const match of highConfidence) {
      const transaction = transactionsById.get(match.transactionId);
      const payment = paymentsById.get(match.paymentId);
      if (!transaction || !payment) {
        continue;
      }
      const recorded = await recordMoneyReceived(
        payment.id,
        {
          amount: Number(transaction.amount),
          paidDate: transaction.date,
          method: payment.method ?? "BANK_TRANSFER",
          key: `bank:${transaction.id}`,
          source: "Bank reconciliation",
        },
        (tx) =>
          tx.bankTransaction.update({
            where: { id: transaction.id },
            data: { status: "MATCHED", matchedPaymentId: payment.id },
          }),
      );
      if (recorded && !recorded.duplicate) {
        applied++;
      }
    }
  }
  return NextResponse.json(
    {
      dryRun: dryRun,
      appliedHighConfidence: dryRun ? 0 : applied,
      highConfidenceMatches: highConfidence,
      suggestions: suggestions,
      unmatchedTransactions: result.unmatchedTransactionIds.length,
      unmatchedPayments: result.unmatchedPaymentIds.length,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
});
export const dynamic = "force-dynamic";
