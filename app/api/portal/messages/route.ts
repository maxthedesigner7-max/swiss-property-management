// Reconstructed from the production build (module 258846).
import { NextResponse } from "next/server";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET(e) {
  const t = await getPortalSession();
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (new URL(e.url).searchParams.get("count") === "1") {
    const e = await prisma.message.count({
      where: { thread: { tenantId: t.tenantId }, senderType: "ADMIN", readAt: null },
    });
    return NextResponse.json({ unread: e });
  }
  const r = await prisma.messageThread.findMany({
    where: { tenantId: t.tenantId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { updatedAt: "desc" },
  });
  const i = r.flatMap((e) =>
    e.messages.filter((e) => e.senderType === "ADMIN" && !e.readAt).map((e) => e.id),
  );
  if (i.length > 0) {
    await prisma.message.updateMany({ where: { id: { in: i } }, data: { readAt: new Date() } });
  }
  return NextResponse.json(r);
});
