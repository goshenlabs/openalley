import { CronExpressionParser } from "cron-parser";

export function computeNextRun(schedule: string, fromDate = new Date()) {
  const interval = CronExpressionParser.parse(schedule, {
    currentDate: fromDate,
    strict: false
  });

  return interval.next().toDate();
}

export function shouldRequireConfirmationForAutomation(input: {
  requiredConfirmation: boolean;
  actionRequiresConfirmation: boolean;
}) {
  return input.requiredConfirmation || input.actionRequiresConfirmation;
}
