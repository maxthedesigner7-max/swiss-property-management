// Reconstructed from the production build (module 587757).
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const c = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});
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
  const l = c.safeParse(t);
  if (!l.success) {
    return NextResponse.json({ error: l.error.flatten() }, { status: 400 });
  }
  const u = await prisma.user.findUnique({ where: { id: a.user.id } });
  if (!u) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (!(await bcrypt.compare(l.data.currentPassword, u.password))) {
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
  }
  const d = await bcrypt.hash(l.data.newPassword, 12);
  await prisma.user.update({
    where: { id: u.id },
    data: { password: d, sessionVersion: { increment: 1 } },
  });
  return NextResponse.json({ success: true });
});
