// Reconstructed from the production build (module 248347).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authenticator } from "otplib";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const c = z.object({ code: z.string().min(6).max(8) });
export const POST = withErrorHandler(async function POST(e) {
  let t;
  const a = await getServerSession(authOptions);
  if (!a) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const n = c.safeParse(t);
  if (!n.success) {
    return NextResponse.json({ error: n.error.issues[0]?.message }, { status: 400 });
  }
  const u = await prisma.user.findUnique({ where: { id: a.user.id } });
  return u?.twoFactorEnabled && u.twoFactorSecret
    ? authenticator.check(n.data.code, u.twoFactorSecret)
      ? (await prisma.user.update({
          where: { id: a.user.id },
          data: { twoFactorEnabled: false, twoFactorSecret: null, twoFactorBackupCodes: [] },
        }),
        NextResponse.json({ ok: true }))
      : NextResponse.json({ error: "Invalid 2FA code" }, { status: 401 })
    : NextResponse.json({ error: "2FA is not enabled" }, { status: 400 });
});
