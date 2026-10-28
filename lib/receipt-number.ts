import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 4;

function isReceiptNumberConflict(error: unknown) {
  const code = (error as { code?: string } | null)?.code;
  const message = error instanceof Error ? error.message : String(error);
  return (code === "P2002" || /unique constraint/i.test(message)) && /receiptNumber/i.test(message);
}

/**
 * Returns the payment's receipt number, assigning the next REC-<year>-NNNN if it
 * has none. Numbers come from a per-year Postgres sequence. If a number is
 * already taken (e.g. one entered by hand), the sequence is moved past the
 * highest existing number and the assignment retried.
 */
export async function generateReceiptNumber(paymentId: string) {
  let lastConflict: unknown;
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    select: { receiptNumber: true, receiptGeneratedAt: true },
  });
  if (payment?.receiptNumber && payment.receiptGeneratedAt) {
    return { receiptNumber: payment.receiptNumber, receiptGeneratedAt: payment.receiptGeneratedAt };
  }
  const year = new Date().getFullYear();
  const sequenceName = `receipt_seq_${year}`;
  const prefix = `REC-${year}-`;
  const existing = await prisma.$queryRawUnsafe<{ max_seq: number | null }[]>(
    `SELECT MAX(CAST(SUBSTRING("receiptNumber" FROM '[0-9]+$') AS INTEGER)) AS max_seq
     FROM "Payment" WHERE "receiptNumber" LIKE $1`,
    `${prefix}%`,
  );
  const firstNumber = (existing[0]?.max_seq ?? 0) + 1;
  try {
    await prisma.$executeRawUnsafe(`CREATE SEQUENCE IF NOT EXISTS "${sequenceName}" START ${firstNumber}`);
  } catch (error) {
    // Another request may have created the sequence at the same moment.
    const message = error instanceof Error ? error.message : String(error);
    if (!(/already exists/i.test(message) || /23505/.test(message) || /duplicate key value/i.test(message))) {
      throw error;
    }
  }
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const next = await prisma.$queryRawUnsafe<{ n: bigint }[]>(`SELECT nextval('"${sequenceName}"') AS n`);
    const sequenceNumber = String(next[0].n).padStart(4, "0");
    const receiptNumber = `${prefix}${sequenceNumber}`;
    const receiptGeneratedAt = new Date();
    try {
      await prisma.payment.update({
        where: { id: paymentId },
        data: { receiptNumber, receiptGeneratedAt },
      });
      return { receiptNumber, receiptGeneratedAt };
    } catch (error) {
      if (!isReceiptNumberConflict(error)) {
        throw error;
      }
      lastConflict = error;
      await prisma.$queryRawUnsafe(
        `SELECT setval('"${sequenceName}"', GREATEST(
           (SELECT last_value FROM "${sequenceName}"),
           COALESCE((SELECT MAX(CAST(SUBSTRING("receiptNumber" FROM '[0-9]+$') AS INTEGER))
                     FROM "Payment" WHERE "receiptNumber" LIKE $1), 0)
         ))`,
        `${prefix}%`,
      );
    }
  }
  throw lastConflict;
}
