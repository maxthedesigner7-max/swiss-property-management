// Reconstructed from the production build (module 60287).
const t = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);
export function interpretCheckoutSession(e) {
  const t = e.metadata?.paymentId;
  return t ? { paymentId: t, markPaid: e.payment_status === "paid" } : null;
}
export function isHandledEvent(e) {
  return t.has(e);
}
