// Reconstructed from the production build (module 853256).
import { compare, hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const u = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8) });
export const PATCH = withErrorHandler(async function PATCH(e) {
  let t;
  const r = await getPortalSession();
  if (!r) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    t = await e.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const i = u.safeParse(t);
  if (!i.success) {
    return NextResponse.json({ error: i.error.flatten() }, { status: 400 });
  }
  const { currentPassword, newPassword } = i.data;
  const p = await prisma.tenant.findUnique({
    where: { id: r.tenantId },
    select: { portalPassword: true },
  });
  if (!p || !p.portalPassword || !(await compare(currentPassword, p.portalPassword))) {
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
  }
  const c = await hash(newPassword, 12);
  await prisma.tenant.update({
    where: { id: r.tenantId },
    data: { portalPassword: c, sessionVersion: { increment: 1 } },
  });
  return NextResponse.json({ success: true });
});
