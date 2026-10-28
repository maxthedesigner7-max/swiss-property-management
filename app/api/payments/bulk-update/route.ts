// Reconstructed from the production build (module 868818).
import { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { generateReceiptNumber } from "@/lib/receipt-number";
const R = z.object({
  ids: z.array(z.string()).min(1).max(200),
  status: z.enum(["PENDING", "PAID", "OVERDUE", "PARTIAL"]),
  paidDate: z.string().optional().nullable(),
  method: z.enum(["BANK_TRANSFER", "CASH", "CARD", "CHEQUE"]).optional().nullable(),
});
export async function POST(e) {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = await e.json();
  const o = R.safeParse(a);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const { ids, status, paidDate, method } = o.data;
  if (status === "PARTIAL") {
    return NextResponse.json(
      {
        error:
          "Partial payments must be recorded individually, so the amount received can be entered.",
      },
      { status: 400 },
    );
  }
  const w = await getActiveBrand();
  const f = { id: { in: ids }, ...(w ? { lease: { unit: { property: { brand: w } } } } : {}) };
  let y = 0;
  const A = [];
  if (status === "PAID") {
    for (let e of await prisma.payment.findMany({
      where: { ...f, receiptNumber: null },
      select: { id: true },
    })) {
      try {
        await generateReceiptNumber(e.id);
        y++;
      } catch (t) {
        console.error("[payments/bulk-update] receipt number failed for", e.id, t);
        A.push(e.id);
      }
    }
  }
  const v = await prisma.payment.updateMany({
    where: A.length ? { ...f, id: { in: ids.filter((e) => !A.includes(e)) } } : f,
    data: {
      status: status,
      ...(paidDate ? { paidDate: new Date(paidDate) } : {}),
      ...(method ? { method: method } : {}),
    },
  });
  if (status === "PAID") {
    const e = ids.filter((e) => !A.includes(e));
    if (e.length) {
      await prisma.$executeRaw`
        UPDATE "Payment" SET "amountPaid" = "amount"
        WHERE "id" IN (${Prisma.join(e)}) AND "status" = 'PAID'
      `;
    }
  }
  try {
    await logAudit("BULK_UPDATE", "Payment", ids.join(","), t.user?.id, t.user?.name ?? undefined, {
      count: v.count,
      status: status,
      receiptsIssued: y,
      skipped: A.length,
    });
  } catch (e) {
    console.error("[audit] Failed to log Payment BULK_UPDATE:", e);
  }
  return NextResponse.json({
    updated: v.count,
    receiptsIssued: y,
    ...(A.length ? { skipped: A.length, skippedIds: A } : {}),
  });
}
