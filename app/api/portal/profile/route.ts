// Reconstructed from the production build (module 996764).
import { NextResponse } from "next/server";
import { z } from "zod";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
import { withErrorHandler } from "@/lib/api-handler";
const u = z.object({
  phone: z.string().optional().nullable(),
  emergencyContact: z.string().optional().nullable(),
});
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
  const s = u.safeParse(t);
  if (!s.success) {
    return NextResponse.json({ error: s.error.flatten() }, { status: 400 });
  }
  const o = await prisma.tenant.update({
    where: { id: r.tenantId },
    data: s.data,
    select: { id: true, phone: true, emergencyContact: true },
  });
  return NextResponse.json(o);
});
