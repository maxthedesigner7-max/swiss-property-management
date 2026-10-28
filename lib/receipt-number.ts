// Reconstructed from the production build (module 22118).
import { prisma } from "@/lib/prisma";
export async function generateReceiptNumber(e) {
  let t;
  const a = await prisma.payment.findUnique({
    where: { id: e },
    select: { receiptNumber: true, receiptGeneratedAt: true },
  });
  if (a?.receiptNumber && a.receiptGeneratedAt) {
    return { receiptNumber: a.receiptNumber, receiptGeneratedAt: a.receiptGeneratedAt };
  }
  const n = new Date().getFullYear();
  const i = `receipt_seq_${n}`;
  const s = `REC-${n}-`;
  const o = await prisma.$queryRawUnsafe(
    `SELECT MAX(CAST(SUBSTRING("receiptNumber" FROM '[0-9]+$') AS INTEGER)) AS max_seq
     FROM "Payment" WHERE "receiptNumber" LIKE $1`,
    `${s}%`,
  );
  const l = (o[0]?.max_seq ?? 0) + 1;
  try {
    await prisma.$executeRawUnsafe(`CREATE SEQUENCE IF NOT EXISTS "${i}" START ${l}`);
  } catch (t) {
    let e;
    e = t instanceof Error ? t.message : String(t);
    if (!(/already exists/i.test(e) || /23505/.test(e) || /duplicate key value/i.test(e))) {
      throw t;
    }
  }
  for (let a = 0; a < 4; a++) {
    const a = await prisma.$queryRawUnsafe(`SELECT nextval('"${i}"') AS n`);
    const n = String(a[0].n).padStart(4, "0");
    const o = `${s}${n}`;
    const l = new Date();
    try {
      await prisma.payment.update({
        where: { id: e },
        data: { receiptNumber: o, receiptGeneratedAt: l },
      });
      return { receiptNumber: o, receiptGeneratedAt: l };
    } catch (e) {
      if (
        !(function (e) {
          const t = e?.code;
          const a = e instanceof Error ? e.message : String(e);
          return (t === "P2002" || /unique constraint/i.test(a)) && /receiptNumber/i.test(a);
        })(e)
      ) {
        throw e;
      }
      t = e;
      await prisma.$queryRawUnsafe(
        `SELECT setval('"${i}"', GREATEST(
           (SELECT last_value FROM "${i}"),
           COALESCE((SELECT MAX(CAST(SUBSTRING("receiptNumber" FROM '[0-9]+$') AS INTEGER))
                     FROM "Payment" WHERE "receiptNumber" LIKE $1), 0)
         ))`,
        `${s}%`,
      );
    }
  }
  throw t;
}
