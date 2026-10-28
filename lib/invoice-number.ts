// Reconstructed from the production build (module 910158).
import { prisma } from "@/lib/prisma";
export async function generateInvoiceNumber(e) {
  const t = await prisma.journalEntry.findUnique({
    where: { id: e },
    select: { invoiceNumber: true },
  });
  if (t?.invoiceNumber) {
    return t.invoiceNumber;
  }
  const a = new Date().getFullYear();
  const n = `invoice_seq_${a}`;
  const i = `INV-${a}-`;
  const o = await prisma.$queryRawUnsafe(
    `SELECT MAX(CAST(SUBSTRING("invoiceNumber" FROM '[0-9]+$') AS INTEGER)) AS max_seq
     FROM "JournalEntry" WHERE "invoiceNumber" LIKE $1`,
    `${i}%`,
  );
  const s = (o[0]?.max_seq ?? 0) + 1;
  try {
    await prisma.$executeRawUnsafe(`CREATE SEQUENCE IF NOT EXISTS "${n}" START ${s}`);
  } catch (t) {
    let e;
    e = t instanceof Error ? t.message : String(t);
    if (!(/already exists/i.test(e) || /23505/.test(e) || /duplicate key value/i.test(e))) {
      throw t;
    }
  }
  const l = await prisma.$queryRawUnsafe(`SELECT nextval('"${n}"') AS n`);
  const u = String(l[0].n).padStart(4, "0");
  const d = `${i}${u}`;
  await prisma.journalEntry.update({ where: { id: e }, data: { invoiceNumber: d } });
  return d;
}
