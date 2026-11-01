// Reconstructed from the production build (module 251332).
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const d = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "Password must be at least 8 characters"),
  portal: z.enum(["ADMIN", "TENANT", "OWNER"]),
});
export const POST = withErrorHandler(async function POST(e) {
  let t;
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const r = d.safeParse(t);
  if (!r.success) {
    return NextResponse.json(
      { error: r.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }
  const { token, password, portal } = r.data;
  const u = await prisma.passwordResetToken.findUnique({ where: { token: token } });
  if (!u || u.portalType !== portal || u.usedAt !== null || u.expiresAt < new Date()) {
    return NextResponse.json({ error: "Invalid or expired reset link" }, { status: 400 });
  }
  const p = await bcrypt.hash(password, 12);
  if (portal === "ADMIN") {
    await prisma.user.update({
      where: { id: u.entityId },
      data: { password: p, sessionVersion: { increment: 1 } },
    });
  } else if (portal === "TENANT") {
    await prisma.tenant.update({
      where: { id: u.entityId },
      data: { portalPassword: p, sessionVersion: { increment: 1 } },
    });
  } else if (portal === "OWNER") {
    await prisma.propertyOwner.update({
      where: { id: u.entityId },
      data: { portalPassword: p, sessionVersion: { increment: 1 } },
    });
  }
  await prisma.passwordResetToken.update({ where: { id: u.id }, data: { usedAt: new Date() } });
  return NextResponse.json({ ok: true });
});
