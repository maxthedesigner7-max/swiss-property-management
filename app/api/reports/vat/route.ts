// Reconstructed from the production build (module 11016).
import { format } from "date-fns";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
import { computeVatReturn } from "@/lib/vat";
function p(e) {
  if (e == null) {
    return "";
  }
  const t = String(e);
  return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}
export const GET = withErrorHandler(async (e) => {
  var t;
  let a;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(e.url);
  const d =
    ((t = new Date()),
    (a = Math.floor(t.getMonth() / 3)),
    { from: new Date(t.getFullYear(), 3 * a, 1), to: new Date(t.getFullYear(), 3 * a + 3, 1) });
  const h = searchParams.get("from") ? new Date(searchParams.get("from")) : d.from;
  const m = searchParams.get("to") ? new Date(`${searchParams.get("to")}T23:59:59.999`) : d.to;
  const f = searchParams.get("format") ?? "json";
  const v = await getActiveBrand();
  if (!v) {
    return NextResponse.json({ error: "No workspace selected" }, { status: 400 });
  }
  const [R, y] = await Promise.all([
    prisma.payment.findMany({
      where: {
        status: "PAID",
        paidDate: { gte: h, lt: m },
        lease: { unit: { property: { brand: v } } },
      },
      select: { amount: true, lease: { select: { vatRate: true } } },
    }),
    prisma.expense.findMany({
      where: { date: { gte: h, lt: m }, vatAmount: { not: null }, property: { brand: v } },
      select: { vatAmount: true },
    }),
  ]);
  const w = R.map((e) => ({ base: Number(e.amount), rate: e.lease.vatRate ?? 0 }));
  const g = y.map((e) => Number(e.vatAmount));
  const E = computeVatReturn(w, g);
  const C = { from: format(h, "yyyy-MM-dd"), to: format(new Date(m.getTime() - 1), "yyyy-MM-dd") };
  if (f === "csv") {
    const e = [
      p("VAT Return Summary"),
      `${p("Period")},${p(C.from)} to ${p(C.to)}`,
      "",
      `${p("Line")},${p("Amount (AED)")}`,
      `${p("Standard-rated supplies (rent base)")},${E.outputBase.toFixed(2)}`,
      `${p("Output VAT (on rent)")},${E.outputVat.toFixed(2)}`,
      `${p("Recoverable input VAT (expenses)")},${E.inputVat.toFixed(2)}`,
      `${p("Net VAT payable")},${E.netVatPayable.toFixed(2)}`,
    ].join("\n");
    return new NextResponse(e, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="vat-return-${C.from}-to-${C.to}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }
  return NextResponse.json(
    { period: C, ...E, salesCount: R.length, expenseCount: y.length },
    { headers: { "Cache-Control": "no-store" } },
  );
});
export const dynamic = "force-dynamic";
