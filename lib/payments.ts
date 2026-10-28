// Reconstructed from the production build (module 977965).
function t(e) {
  return Math.round(100 * e) / 100;
}
function n(e) {
  return Math.round(100 * e);
}
export class PaymentAmountError extends Error {}
export function outstandingOf(e, r) {
  return t(Math.max(0, n(e) - n(r)) / 100);
}
export function reconcileAmountPaid(e) {
  const { amount, status } = e;
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new PaymentAmountError("Payment amount must be a positive number.");
  }
  if (status === "PAID") {
    return t(amount);
  }
  const u = e.amountPaid ?? 0;
  if (!Number.isFinite(u) || u < 0) {
    throw new PaymentAmountError("Amount received cannot be negative.");
  }
  if (n(u) > n(amount)) {
    throw new PaymentAmountError("Amount received cannot exceed the payment amount.");
  }
  if (status === "PARTIAL") {
    if (0 >= n(u)) {
      throw new PaymentAmountError(
        "A partial payment needs the amount received. Use Pending if nothing has been received yet.",
      );
    }
    if (n(u) >= n(amount)) {
      throw new PaymentAmountError(
        "Amount received equals the full amount — mark this payment as Paid instead of Partial.",
      );
    }
  }
  return t(u);
}
