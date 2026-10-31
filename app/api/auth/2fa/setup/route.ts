// Reconstructed from the production build (module 638496).
import crypto from "crypto";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authenticator } from "otplib";
import QRCode from "qrcode";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
export const GET = withErrorHandler(async function GET() {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const e = authenticator.generateSecret(20);
  const r = authenticator.keyuri(t.user.email ?? t.user.id, "Swiss Property Management", e);
  const s = await QRCode.toDataURL(r);
  return NextResponse.json({ secret: e, qrCode: s, otpAuthUrl: r });
});
export const POST = withErrorHandler(async function POST(t) {
  let e;
  const r = await getServerSession(authOptions);
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    e = await t.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { secret, code } = e;
  if (!secret || !code) {
    return NextResponse.json({ error: "secret and code are required" }, { status: 400 });
  }
  if (!authenticator.check(code, secret)) {
    return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
  }
  const f = Array.from({ length: 8 }, () => crypto.randomBytes(4).toString("hex").toUpperCase());
  await prisma.user.update({
    where: { id: r.user.id },
    data: { twoFactorEnabled: true, twoFactorSecret: secret, twoFactorBackupCodes: f },
  });
  return NextResponse.json({ ok: true, backupCodes: f });
});
