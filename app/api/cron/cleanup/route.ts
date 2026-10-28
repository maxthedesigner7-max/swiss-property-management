// Reconstructed from the production build (module 521433).
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  const t = e.headers.get("authorization");
  const r = process.env.CRON_SECRET;
  if (!r || t !== `Bearer ${r}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const a = new Date();
  a.setDate(a.getDate() - 365);
  const s = await prisma.auditLog.deleteMany({ where: { createdAt: { lt: a } } });
  return NextResponse.json({
    ok: true,
    deletedAuditLogs: s.count,
    retentionDays: 365,
    timestamp: new Date().toISOString(),
  });
});
export const runtime = "nodejs";
