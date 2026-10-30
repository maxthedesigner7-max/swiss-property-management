import { NextResponse } from "next/server";
import Stripe from "stripe";
import { recordMoneyReceived } from "@/lib/payment-recording";
import { interpretCheckoutSession, isHandledEvent } from "@/lib/stripe-webhook";
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
export async function POST(request) {
  let event;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }
  const rawBody = await request.text();
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    return NextResponse.json(
      { error: `Signature verification failed: ${error instanceof Error ? error.message : "unknown"}` },
      { status: 400 },
    );
  }
  if (!isHandledEvent(event.type)) {
    return NextResponse.json({ received: true, ignored: event.type });
  }
  const checkout = interpretCheckoutSession(event.data.object);
  if (!checkout || !checkout.paid || checkout.amountReceived <= 0) {
    return NextResponse.json({ received: true, settled: false });
  }
  // Keyed by session, so Stripe's retries of the same event don't count the money twice.
  const recorded = await recordMoneyReceived(checkout.paymentId, {
    amount: checkout.amountReceived,
    paidDate: new Date(),
    method: "CARD",
    key: `stripe:${checkout.sessionId}`,
    source: "Stripe",
  });
  if (!recorded) {
    console.error("[stripe] Checkout session for unknown payment", checkout.paymentId, checkout.sessionId);
    return NextResponse.json({ received: true, settled: false, error: "Payment not found" });
  }
  if (recorded.excess > 0) {
    console.warn("[stripe] Received more than was owed", checkout.paymentId, recorded.excess);
  }
  return NextResponse.json({
    received: true,
    settled: !recorded.duplicate,
    status: recorded.status,
    paymentId: checkout.paymentId,
  });
}
export const dynamic = "force-dynamic";
