// Reconstructed from the production build (module 823246).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const p = z.object({ name: z.string().min(1).max(100).optional() });
export const GET = withErrorHandler(async () => {
  const e = await getServerSession(authOptions);
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const t = await prisma.user.findUnique({
    where: { id: e.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      twoFactorEnabled: true,
      createdAt: true,
    },
  });
  return t ? NextResponse.json(t) : NextResponse.json({ error: "Not found" }, { status: 404 });
});
export async function PATCH(e) {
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
  const o = p.safeParse(t);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const l = await prisma.user.update({
    where: { id: a.user.id },
    data: o.data,
    select: { id: true, email: true, name: true, role: true },
  });
  return NextResponse.json(l);
}
