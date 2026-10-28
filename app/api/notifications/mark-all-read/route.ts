// Reconstructed from the production build (module 183239).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export const POST = withErrorHandler(async () =>
  (await getServerSession(authOptions))
    ? (await prisma.notification.updateMany({ where: { read: false }, data: { read: true } }),
      NextResponse.json({ success: true }))
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
);
