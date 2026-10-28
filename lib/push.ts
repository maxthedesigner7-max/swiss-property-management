// Reconstructed from the production build (module 369749).
import webpush from "web-push";
import { prisma } from "@/lib/prisma";
const u = "BEQVgoUwoKIcIU5GRUjf7FO1rb1YuGht24wzPy9gh-QhWbxRjLp6iqFA_byYHwhmjlMXP6JzBaFRTnvECWUeQA0";
const h = process.env.VAPID_PRIVATE_KEY;
const a = process.env.VAPID_SUBJECT ?? "mailto:noreply@swissproperties.net";
export async function sendPushToTenant(t, e) {
  if (!u || !h) {
    return;
  }
  const r = await prisma.tenantPushSubscription.findMany({ where: { tenantId: t } });
  const o = JSON.stringify({ ...e, icon: e.icon ?? "/logo.png" });
  for (let t of r) {
    try {
      await webpush.sendNotification(
        { endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } },
        o,
      );
    } catch (e) {
      if (e instanceof Error && "statusCode" in e && e.statusCode === 410) {
        await prisma.tenantPushSubscription.delete({ where: { id: t.id } }).catch(() => {});
      }
    }
  }
}
if (u && h) {
  webpush.setVapidDetails(a, u, h);
}
