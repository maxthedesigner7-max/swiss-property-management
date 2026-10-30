import type { PaymentStatus, Prisma } from "@prisma/client";

function roundMoney(amount: number) {
  return Math.round(100 * amount) / 100;
}

function toFils(amount: number) {
  return Math.round(100 * amount);
}

export class PaymentAmountError extends Error {}

type MoneyValue = Prisma.Decimal | number | string;

/** The money fields every payment row has. */
export interface PaymentMoney {
  amount: MoneyValue;
  amountPaid?: MoneyValue | null;
  status: PaymentStatus | string;
}

/** What is still owed on a payment (never negative). */
export function outstandingOf(amount: number, amountPaid: number) {
  return roundMoney(Math.max(0, toFils(amount) - toFils(amountPaid)) / 100);
}

/**
 * Money received against a payment, judged by its status: PAID counts in full
 * (also rows whose amountPaid was never filled in), PARTIAL counts amountPaid,
 * PENDING/OVERDUE count nothing (older rows reverted from PAID can still carry
 * a stale amountPaid).
 */
export function receivedOf(payment: PaymentMoney) {
  if (payment.status === "PAID") {
    return roundMoney(Number(payment.amount));
  }
  return payment.status === "PARTIAL" ? roundMoney(Number(payment.amountPaid ?? 0)) : 0;
}

/** What is still owed on a payment, judged by its status (see receivedOf). */
export function balanceOf(payment: PaymentMoney) {
  return outstandingOf(Number(payment.amount), receivedOf(payment));
}

/**
 * True when money is still owed after the due date. Uses the same cut-off as the
 * overdue sweep in lib/notifications.ts, so a PENDING row the sweep hasn't reached
 * yet and a part-paid row past its due date both count.
 */
export function isOverdue(payment: PaymentMoney & { dueDate: Date | string }, asOf = new Date()) {
  return balanceOf(payment) > 0 && new Date(payment.dueDate) < asOf;
}

/** Payments that may count as overdue (filter the rows with isOverdue). */
export function overdueCandidatesWhere(asOf = new Date()): Prisma.PaymentWhereInput {
  return { status: { not: "PAID" }, dueDate: { lt: asOf } };
}

/** Payments for the arrears report: part-paid ones, and unpaid ones past due (filter out a zero balanceOf). */
export function arrearsWhere(asOf = new Date()): Prisma.PaymentWhereInput {
  return { OR: [{ status: { in: ["OVERDUE", "PARTIAL"] } }, { status: "PENDING", dueDate: { lt: asOf } }] };
}

/** Adds money amounts in fils, so long lists don't pick up float drift. */
export function sumMoney(amounts: number[]) {
  return amounts.reduce((total, amount) => total + toFils(amount), 0) / 100;
}

/** Payments that brought money in during [from, to) by paidDate (sum them with receivedOf). */
export function receivedBetweenWhere(from: Date, to: Date): Prisma.PaymentWhereInput {
  return { status: { in: ["PAID", "PARTIAL"] }, paidDate: { gte: from, lt: to } };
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
  } else if (toFils(received) > 0) {
    throw new PaymentAmountError(
      "Money has been received on this payment — mark it as Partial or Paid instead.",
    );
  }
  return roundMoney(received);
}

export interface PaymentState {
  amount: number;
  amountPaid: number;
  status: PaymentStatus;
  paidDate: Date | null;
}

export interface PaymentChange {
  amount?: number;
  /** undefined or null = not given. */
  amountPaid?: number | null;
  status?: PaymentStatus;
  /** undefined = not given; null = clear it (only honoured where no paid date is required). */
  paidDate?: Date | null;
}

/**
 * The amountPaid and paidDate a payment should end up with after `change`.
 * PAID stores the full amount; PARTIAL keeps or takes the amount received;
 * PENDING and OVERDUE mean nothing was received, so they clear both (setting a
 * paid payment back to unpaid removes the money recorded on it). A payment that
 * becomes PAID, or whose part payment changes, without a paid date is dated `now`.
 * Throws PaymentAmountError with a user-facing message.
 */
export function resolvePaymentChange(current: PaymentState, change: PaymentChange, now = new Date()) {
  const status = change.status ?? current.status;
  const amount = change.amount ?? current.amount;
  const amountPaid = reconcileAmountPaid({
    amount,
    status,
    amountPaid: change.amountPaid ?? (status === "PARTIAL" && current.status === "PARTIAL" ? current.amountPaid : 0),
  });
  let paidDate: Date | null = null;
  if (status === "PAID" || status === "PARTIAL") {
    const newlyReceived =
      status !== current.status || (status === "PARTIAL" && toFils(amountPaid) !== toFils(current.amountPaid));
    paidDate = change.paidDate ?? (newlyReceived ? now : (current.paidDate ?? now));
  }
  return { status, amount, amountPaid, paidDate };
}
