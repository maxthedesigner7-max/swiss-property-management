// Reconstructed from the production build (module 826590).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e) => {
  let t;
  const a = await getServerSession(authOptions);
  if (!a) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (a.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(e.url);
  const l = searchParams.get("entity") || undefined;
  const d = searchParams.get("action") || undefined;
  const u = searchParams.get("userId") || undefined;
  const c = searchParams.get("userName") || undefined;
  const p = searchParams.get("from") || undefined;
  const h = searchParams.get("to") || undefined;
  const R = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const v = Math.min(200, parseInt(searchParams.get("limit") ?? String(50), 10));
  const g = {
    ...(l ? { entity: l } : {}),
    ...(d ? { action: d } : {}),
    ...(u ? { userId: u } : {}),
    ...(c ? { userName: { contains: c, mode: "insensitive" } } : {}),
    ...(p || h
      ? {
          createdAt: {
            ...(p ? { gte: new Date(p) } : {}),
            ...(h ? { lte: ((t = new Date(h)).setHours(23, 59, 59, 999), t) } : {}),
          },
        }
      : {}),
  };
  const [m, w] = await Promise.all([
    prisma.auditLog.findMany({
      where: g,
      // id breaks ties so paging never repeats or skips rows that share a value.
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (R - 1) * v,
      take: v,
    }),
    prisma.auditLog.count({ where: g }),
  ]);
  return NextResponse.json({ data: m, total: w, page: R, pageSize: v });
});
