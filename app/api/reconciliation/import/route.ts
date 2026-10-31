// Reconstructed from the production build (module 460091).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseBankCsv } from "@/lib/reconciliation";
import { withErrorHandler } from "@/lib/api-handler";
const c = z.object({
  bankName: z.string().optional(),
  csv: z.string().optional(),
  transactions: z
    .array(
      z.object({
        date: z.string(),
        description: z.string().optional().default(""),
        amount: z.number(),
        reference: z.string().optional().nullable(),
      }),
    )
    .optional(),
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = e.headers.get("content-type") ?? "";
  let l = [];
  try {
    if (a.includes("csv") || a.includes("text/plain")) {
      l = parseBankCsv(await e.text());
    } else {
      const a = c.safeParse(await e.json());
      if (!a.success) {
        return NextResponse.json({ error: a.error.flatten() }, { status: 400 });
      }
      t = a.data.bankName;
      if (a.data.csv) {
        l = parseBankCsv(a.data.csv);
      } else {
        if (a.data.transactions) {
          l = a.data.transactions.map((e) => ({
            date: new Date(e.date),
            description: e.description ?? "",
            amount: e.amount,
            reference: e.reference ?? undefined,
          }));
        }
      }
    }
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not parse import" },
      { status: 400 },
    );
  }
  const u = l.filter(
    (e) => e.date instanceof Date && !Number.isNaN(e.date.getTime()) && Number.isFinite(e.amount),
  );
  if (u.length === 0) {
    return NextResponse.json({ error: "No valid transactions found in import" }, { status: 400 });
  }
  const d = await prisma.bankTransaction.createMany({
    data: u.map((e) => ({
      date: e.date,
      description: e.description || "(no description)",
      amount: e.amount,
      reference: e.reference ?? null,
      bankName: t ?? null,
      status: "UNMATCHED",
    })),
  });
  return NextResponse.json(
    { imported: d.count, skipped: l.length - u.length },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
});
export const dynamic = "force-dynamic";
