import webpush from "web-push";
import { prisma } from "@/lib/prisma";

// Inlined at build time from NEXT_PUBLIC_VAPID_PUBLIC_KEY in the production build.
const VAPID_PUBLIC_KEY = "BEQVgoUwoKIcIU5GRUjf7FO1rb1YuGht24wzPy9gh-QhWbxRjLp6iqFA_byYHwhmjlMXP6JzBaFRTnvECWUeQA0";
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT ?? "mailto:noreply@swissproperties.net";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  icon?: string;
  tag?: string;
}

/** Sends a web push to every device the tenant subscribed from, dropping subscriptions that have expired. */
export async function sendPushToTenant(tenantId: string, payload: PushPayload) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    return;
  }
  const subscriptions = await prisma.tenantPushSubscription.findMany({ where: { tenantId } });
  const message = JSON.stringify({ ...payload, icon: payload.icon ?? "/logo.png" });
  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification(
        { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
        message,
      );
    } catch (error) {
      if (error instanceof Error && "statusCode" in error && error.statusCode === 410) {
        await prisma.tenantPushSubscription.delete({ where: { id: subscription.id } }).catch(() => {});
      }
    }
  }
}

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
}
