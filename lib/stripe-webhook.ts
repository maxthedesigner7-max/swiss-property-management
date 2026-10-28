import type Stripe from "stripe";

const HANDLED_EVENTS = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);

/** The rent payment a checkout session settles (from its metadata), or null if it isn't one of ours. */
export function interpretCheckoutSession(session: Stripe.Checkout.Session) {
  const paymentId = session.metadata?.paymentId;
  return paymentId ? { paymentId, markPaid: session.payment_status === "paid" } : null;
}

export function isHandledEvent(eventType: string) {
  return HANDLED_EVENTS.has(eventType);
}
