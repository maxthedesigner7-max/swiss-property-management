// Reconstructed from the production build (module 757007).
import { NextResponse } from "next/server";
import { isEmailConfigured } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET() {
  const e = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      {
        status: "ok",
        db: "up",
        email: isEmailConfigured() ? "up" : "unconfigured",
        latencyMs: Date.now() - e,
        timestamp: new Date().toISOString(),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { status: "error", db: "down", timestamp: new Date().toISOString() },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
});
export const dynamic = "force-dynamic";
