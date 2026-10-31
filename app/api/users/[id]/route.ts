// Reconstructed from the production build (module 121551).
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const p = z.object({
  name: z.string().min(1).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  role: z.enum(["ADMIN", "MANAGER"]).optional(),
});
export const PATCH = withErrorHandler(async function PATCH(e, { params }) {
  const r = await getServerSession(authOptions);
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (r.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const l = await e.json();
  if (r.user.id === id && undefined !== l.role) {
    return NextResponse.json({ error: "Cannot change your own role" }, { status: 400 });
  }
  const u = p.safeParse(l);
  if (!u.success) {
    return NextResponse.json({ error: u.error.flatten() }, { status: 400 });
  }
  if (!(await prisma.user.findUnique({ where: { id: id } }))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const c = await prisma.user.update({
    where: { id: id },
    data: u.data,
    select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true },
  });
  return NextResponse.json(c);
});
export const DELETE = withErrorHandler(async function DELETE(e, { params }) {
  const r = await getServerSession(authOptions);
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (r.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  if (r.user.id === id) {
    return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 });
  }
  const u = await prisma.user.findUnique({ where: { id: id } });
  if (!u) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (u.role === "ADMIN") {
    const e = await prisma.user.count({ where: { role: "ADMIN" } });
    if (e === 1) {
      return NextResponse.json(
        { error: "Cannot delete the last administrator account" },
        { status: 400 },
      );
    }
  }
  await prisma.user.delete({ where: { id: id } });
  try {
    await logAudit("DELETE", "User", id, r.user.id, r.user.name);
  } catch {}
  return NextResponse.json({ success: true });
});
