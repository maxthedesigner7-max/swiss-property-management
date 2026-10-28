// Reconstructed from the production build (module 522224).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = process.env.CRON_SECRET;
  const r = e.headers.get("authorization");
  if (!t || r !== `Bearer ${t}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = new Date();
  a.setUTCHours(0, 0, 0, 0);
  const i = await prisma.utilityBill.updateMany({
    where: { status: "PENDING", dueDate: { lt: a } },
    data: { status: "OVERDUE" },
  });
  return NextResponse.json({
    ok: true,
    updatedCount: i.count,
    timestamp: new Date().toISOString(),
  });
});
export const runtime = "nodejs";
