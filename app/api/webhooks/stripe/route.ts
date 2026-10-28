// Reconstructed from the production build (module 817948).
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { interpretCheckoutSession, isHandledEvent } from "@/lib/stripe-webhook";
const d = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
export async function POST(e) {
  let t;
  const r = process.env.STRIPE_WEBHOOK_SECRET;
  if (!d || !r) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }
  const n = e.headers.get("stripe-signature");
  if (!n) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }
  const i = await e.text();
  try {
    t = d.webhooks.constructEvent(i, n, r);
  } catch (e) {
    return NextResponse.json(
      { error: `Signature verification failed: ${e instanceof Error ? e.message : "unknown"}` },
      { status: 400 },
    );
  }
  if (!isHandledEvent(t.type)) {
    return NextResponse.json({ received: true, ignored: t.type });
  }
  const l = t.data.object;
  const u = interpretCheckoutSession(l);
  if (!u || !u.markPaid) {
    return NextResponse.json({ received: true, settled: false });
  }
  const p = await prisma.payment.updateMany({
    where: { id: u.paymentId, status: { not: "PAID" } },
    data: { status: "PAID", paidDate: new Date(), method: "CARD" },
  });
  return NextResponse.json({ received: true, settled: p.count > 0, paymentId: u.paymentId });
}
export const dynamic = "force-dynamic";
