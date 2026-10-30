import type Stripe from "stripe";

const HANDLED_EVENTS = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);

/**
 * The rent payment a checkout session settles (from its metadata) and how much it
 * collected, or null if it isn't one of ours. `paid` is false until the money has
 * actually arrived (e.g. a bank debit still processing).
 */
export function interpretCheckoutSession(session: Stripe.Checkout.Session) {
  const paymentId = session.metadata?.paymentId;
  if (!paymentId) {
    return null;
  }
  return {
    paymentId,
    sessionId: session.id,
    amountReceived: (session.amount_total ?? 0) / 100,
    paid: session.payment_status === "paid",
  };
}

export function isHandledEvent(eventType: string) {
  return HANDLED_EVENTS.has(eventType);
}
