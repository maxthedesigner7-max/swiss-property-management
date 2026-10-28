// Reconstructed from the production build (module 880840).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async () => {
  const e = await getServerSession(authOptions);
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = { OR: [{ userId: e.user.id }, { userId: null }] };
  const [a, s] = await Promise.all([
    prisma.notification.findMany({ where: t, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.notification.count({ where: { ...t, read: false } }),
  ]);
  return NextResponse.json({ notifications: a, unreadCount: s });
});
