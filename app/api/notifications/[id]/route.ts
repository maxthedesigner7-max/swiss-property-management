// Reconstructed from the production build (module 273835).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export const PATCH = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const s = await e.json();
  const l = await prisma.notification.update({ where: { id: id }, data: { read: s.read } });
  return NextResponse.json(l);
});
