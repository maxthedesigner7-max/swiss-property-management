export type DunningAction = "notify" | "notify_push" | "manager_alert";

export interface DunningStep {
  stage: number;
  minDaysOverdue: number;
  action: DunningAction;
  label: string;
}

const DUNNING_STEPS: DunningStep[] = [
  { stage: 1, minDaysOverdue: 1, action: "notify", label: "First reminder" },
  { stage: 2, minDaysOverdue: 3, action: "notify_push", label: "Second reminder" },
  { stage: 3, minDaysOverdue: 7, action: "notify_push", label: "Escalation notice" },
  { stage: 4, minDaysOverdue: 14, action: "manager_alert", label: "Manager alert" },
];

export const MAX_DUNNING_STAGE = DUNNING_STEPS[DUNNING_STEPS.length - 1].stage;

/** The next reminder due for a payment `daysOverdue` days late whose last reminder was `currentStage`. */
export function nextDunningStep(daysOverdue: number, currentStage: number): DunningStep | null {
  return DUNNING_STEPS.find((step) => step.stage > currentStage && daysOverdue >= step.minDaysOverdue) ?? null;
}
