// Reconstructed from the production build (module 476476).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { getActiveBrand } from "@/lib/brand";
import { prisma } from "@/lib/prisma";
export const GET = withErrorHandler(async (e, { params }) => {
  if (!(await getServerSession(authOptions))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { threadId } = await params;
  const o = await prisma.messageThread.findUnique({
    where: { id: threadId },
    include: {
      tenant: { select: { id: true, firstName: true, lastName: true, brand: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!o) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const d = await getActiveBrand();
  return d && o.tenant.brand !== d
    ? NextResponse.json({ error: "Not found" }, { status: 404 })
    : NextResponse.json(o);
});
