import type { PaymentStatus } from "@prisma/client";

function roundMoney(amount: number) {
  return Math.round(100 * amount) / 100;
}

function toFils(amount: number) {
  return Math.round(100 * amount);
}

export class PaymentAmountError extends Error {}

/** What is still owed on a payment (never negative). */
export function outstandingOf(amount: number, amountPaid: number) {
  return roundMoney(Math.max(0, toFils(amount) - toFils(amountPaid)) / 100);
}

/**
 * Validates the amount received against the payment's status and returns the
 * value to store in amountPaid. Throws PaymentAmountError with a user-facing message.
 */
export function reconcileAmountPaid(payment: { amount: number; status: PaymentStatus | string; amountPaid?: number | null }) {
  const { amount, status } = payment;
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new PaymentAmountError("Payment amount must be a positive number.");
  }
  if (status === "PAID") {
    return roundMoney(amount);
  }
  const received = payment.amountPaid ?? 0;
  if (!Number.isFinite(received) || received < 0) {
    throw new PaymentAmountError("Amount received cannot be negative.");
  }
  if (toFils(received) > toFils(amount)) {
    throw new PaymentAmountError("Amount received cannot exceed the payment amount.");
  }
  if (status === "PARTIAL") {
    if (0 >= toFils(received)) {
      throw new PaymentAmountError(
        "A partial payment needs the amount received. Use Pending if nothing has been received yet.",
      );
    }
    if (toFils(received) >= toFils(amount)) {
      throw new PaymentAmountError(
        "Amount received equals the full amount — mark this payment as Paid instead of Partial.",
      );
    }
  }
  return roundMoney(received);
}
