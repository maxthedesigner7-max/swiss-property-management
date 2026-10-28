import { addMonthsUTC } from "@/lib/dates";

/** Splits a total into monthly installments; the rounding remainder goes on the last one. */
export function buildPlanSchedule(totalAmount: number, installments: number, startDate: Date) {
  if (!Number.isInteger(installments) || installments < 1) {
    throw Error("installments must be a positive integer");
  }
  if (totalAmount < 0) {
    throw Error("totalAmount must be non-negative");
  }
  const totalFils = Math.round(100 * totalAmount);
  const installmentFils = Math.floor(totalFils / installments);
  const remainderFils = totalFils - installmentFils * installments;
  const schedule: { dueDate: Date; amount: number }[] = [];
  for (let index = 0; index < installments; index++) {
    const amountFils = index === installments - 1 ? installmentFils + remainderFils : installmentFils;
    schedule.push({ dueDate: addMonthsUTC(startDate, index), amount: amountFils / 100 });
  }
  return schedule;
}
