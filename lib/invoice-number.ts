import { prisma } from "@/lib/prisma";

/**
 * Returns the journal entry's invoice number, assigning the next INV-<year>-NNNN
 * if it has none. Numbers come from a per-year Postgres sequence (created on
 * first use and started past any existing number), so concurrent requests can't
 * hand out the same number.
 */
export async function generateInvoiceNumber(journalEntryId: string) {
  const entry = await prisma.journalEntry.findUnique({
    where: { id: journalEntryId },
    select: { invoiceNumber: true },
  });
  if (entry?.invoiceNumber) {
    return entry.invoiceNumber;
  }
  const year = new Date().getFullYear();
  const sequenceName = `invoice_seq_${year}`;
  const prefix = `INV-${year}-`;
  const existing = await prisma.$queryRawUnsafe<{ max_seq: number | null }[]>(
    `SELECT MAX(CAST(SUBSTRING("invoiceNumber" FROM '[0-9]+$') AS INTEGER)) AS max_seq
     FROM "JournalEntry" WHERE "invoiceNumber" LIKE $1`,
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
  const next = await prisma.$queryRawUnsafe<{ n: bigint }[]>(`SELECT nextval('"${sequenceName}"') AS n`);
  const sequenceNumber = String(next[0].n).padStart(4, "0");
  const invoiceNumber = `${prefix}${sequenceNumber}`;
  await prisma.journalEntry.update({ where: { id: journalEntryId }, data: { invoiceNumber } });
  return invoiceNumber;
}
