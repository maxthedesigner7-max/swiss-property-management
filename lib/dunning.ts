// Reconstructed from the production build (module 640488).
const t = [
  { stage: 1, minDaysOverdue: 1, action: "notify", label: "First reminder" },
  { stage: 2, minDaysOverdue: 3, action: "notify_push", label: "Second reminder" },
  { stage: 3, minDaysOverdue: 7, action: "notify_push", label: "Escalation notice" },
  { stage: 4, minDaysOverdue: 14, action: "manager_alert", label: "Manager alert" },
];
export const MAX_DUNNING_STAGE = t[t.length - 1].stage;
export function nextDunningStep(e, r) {
  return t.find((t) => t.stage > r && e >= t.minDaysOverdue) ?? null;
}
