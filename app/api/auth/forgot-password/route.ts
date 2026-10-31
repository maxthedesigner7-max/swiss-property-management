// Reconstructed from the production build (module 987183).
import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { findUserByEmail } from "@/lib/auth";
import { clientKey } from "@/lib/client-key";
import { sendPasswordResetEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { withErrorHandler } from "@/lib/api-handler";
const c = z.object({ email: z.string().email(), portal: z.enum(["ADMIN", "TENANT", "OWNER"]) });
export const POST = withErrorHandler(async function POST(e) {
  let t;
  if (!rateLimit({ key: `forgot-password:${clientKey(e)}`, limit: 5, windowMs: 9e5 }).allowed) {
    return NextResponse.json({ ok: true });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const r = c.safeParse(t);
  if (!r.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { email, portal } = r.data;
  const u = crypto.randomBytes(32).toString("hex");
  const m = new Date(Date.now() + 36e5);
  let f = null;
  let y = "User";
  if (portal === "ADMIN") {
    const e = await findUserByEmail(email);
    if (e) {
      f = e.id;
      y = e.name;
    }
  } else if (portal === "TENANT") {
    const e = await prisma.tenant.findFirst({ where: { email: { equals: email.trim(), mode: "insensitive" } } });
    if (e) {
      f = e.id;
      y = `${e.firstName} ${e.lastName}`;
    }
  } else if (portal === "OWNER") {
    const e = await prisma.propertyOwner.findFirst({ where: { email: { equals: email.trim(), mode: "insensitive" } } });
    if (e) {
      f = e.id;
      y = `${e.firstName} ${e.lastName}`;
    }
  }
  if (f) {
    await prisma.passwordResetToken.deleteMany({
      where: { entityId: f, portalType: portal, usedAt: null },
    });
    await prisma.passwordResetToken.create({
      data: { token: u, portalType: portal, entityId: f, expiresAt: m },
    });
    const e = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    if (
      !(await sendPasswordResetEmail({
        toEmail: email,
        toName: y,
        resetUrl: `${e}${{ ADMIN: "/reset-password", TENANT: "/portal/reset-password", OWNER: "/owner/reset-password" }[portal]}?token=${u}`,
        portalLabel: { ADMIN: "Admin Dashboard", TENANT: "Tenant Portal", OWNER: "Owner Portal" }[
          portal
        ],
      }))
    ) {
      console.error(
        `[forgot-password] Reset token created for a ${portal} account but the email could NOT be delivered. The user has no way to receive it and will stay locked out. Check RESEND_API_KEY.`,
      );
    }
  }
  return NextResponse.json({ ok: true });
});
