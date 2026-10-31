// Reconstructed from the production build (module 884859).
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authenticator } from "otplib";
import { clientKey } from "@/lib/client-key";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { withErrorHandler } from "@/lib/api-handler";
const d = "pending_2fa";
export const POST = withErrorHandler(async function POST(e) {
  let t;
  let r;
  if (!rateLimit({ key: `2fa-verify:${clientKey(e)}`, limit: 5, windowMs: 9e5 }).allowed) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
  const l = await cookies();
  const f = l.get(d)?.value;
  if (!f) {
    return NextResponse.json({ error: "No pending 2FA challenge" }, { status: 401 });
  }
  const p = process.env.NEXTAUTH_SECRET;
  if (!p) {
    throw Error("NEXTAUTH_SECRET is required");
  }
  try {
    t = jwt.verify(f, p).userId;
  } catch {
    return NextResponse.json({ error: "Invalid or expired 2FA challenge" }, { status: 401 });
  }
  try {
    r = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { code } = r;
  if (!code) {
    return NextResponse.json({ error: "code is required" }, { status: 400 });
  }
  const y = await prisma.user.findUnique({ where: { id: t } });
  if (!y || !y.twoFactorEnabled || !y.twoFactorSecret) {
    return NextResponse.json({ error: "2FA not configured" }, { status: 400 });
  }
  const g = authenticator.check(code, y.twoFactorSecret);
  const m = code.replace(/\s/g, "").toUpperCase();
  const v = y.twoFactorBackupCodes.indexOf(m);
  const b = -1 !== v;
  if (!g && !b) {
    return NextResponse.json({ error: "Invalid 2FA code" }, { status: 401 });
  }
  if (b) {
    const e = [...y.twoFactorBackupCodes];
    e.splice(v, 1);
    await prisma.user.update({ where: { id: t }, data: { twoFactorBackupCodes: e } });
  }
  const w = NextResponse.json({ ok: true, userId: t });
  w.cookies.delete(d);
  return w;
});
