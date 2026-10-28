// Reconstructed from the production build (module 209393).
import { NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandler } from "@/lib/api-handler";
import { getPortalSession } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";
const u = z.object({
  endpoint: z.string().url(),
  keys: z.object({ p256dh: z.string(), auth: z.string() }),
});
export const POST = withErrorHandler(async (e) => {
  const t = await getPortalSession();
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const r = await e.json();
  const i = u.safeParse(r);
  if (!i.success) {
    return NextResponse.json({ error: "Invalid subscription" }, { status: 400 });
  }
  const { endpoint, keys } = i.data;
  await prisma.tenantPushSubscription.upsert({
    where: { endpoint: endpoint },
    update: { p256dh: keys.p256dh, auth: keys.auth },
    create: { tenantId: t.tenantId, endpoint: endpoint, p256dh: keys.p256dh, auth: keys.auth },
  });
  return NextResponse.json({ success: true });
});
export const DELETE = withErrorHandler(async (e) => {
  const t = await getPortalSession();
  if (!t) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { endpoint } = await e.json();
  return endpoint
    ? (await prisma.tenantPushSubscription
        .deleteMany({ where: { endpoint: endpoint, tenantId: t.tenantId } })
        .catch(() => {}),
      NextResponse.json({ success: true }))
    : NextResponse.json({ error: "Missing endpoint" }, { status: 400 });
});
