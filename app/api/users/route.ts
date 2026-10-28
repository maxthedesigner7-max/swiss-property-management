// Reconstructed from the production build (module 192464).
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const h = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["ADMIN", "MANAGER"]),
});
export async function GET() {
  const e = await getServerSession(authOptions);
  if (!e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (e.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const t = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(t);
}
export async function POST(e) {
  const t = await getServerSession(authOptions);
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (t.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const a = await e.json();
  const o = h.safeParse(a);
  if (!o.success) {
    return NextResponse.json({ error: o.error.flatten() }, { status: 400 });
  }
  const { name, email, password, role } = o.data;
  if (await prisma.user.findUnique({ where: { email: email } })) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }
  const f = await bcrypt.hash(password, 12);
  const v = await prisma.user.create({
    data: { name: name, email: email, password: f, role: role },
    select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true },
  });
  try {
    await logAudit("CREATE", "User", v.id, t.user.id, t.user.name, {
      email: v.email,
      role: v.role,
    });
  } catch (e) {
    console.error("[audit] Failed to log User CREATE:", e);
  }
  return NextResponse.json(v, { status: 201 });
}
