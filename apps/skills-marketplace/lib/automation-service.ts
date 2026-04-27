import type { Address } from "@openalley/types/marketplace";
import { computeNextRun, shouldRequireConfirmationForAutomation } from "./automation-scheduler";
import {
  createAutomation,
  getAutomationById,
  insertAutomationRunHistory,
  listDueAutomations,
  listAutomationRunHistory,
  listAutomations,
  updateAutomationStatus
} from "./repositories";
import { runGmailInstruction } from "./workspace-service";

export async function createScheduledAutomation(input: {
  userId: string;
  walletAddress: Address;
  skillSlug: string;
  skillId: bigint;
  name: string;
  triggerType: "scheduled" | "event-triggered" | "manual";
  schedule?: string;
  eventCondition?: string;
  instruction: string;
  requiredConfirmation: boolean;
}) {
  const nextRunAt = input.schedule ? computeNextRun(input.schedule) : undefined;

  return createAutomation({
    ...input,
    nextRunAt
  });
}

export async function runAutomationNow(automationId: string, walletAddress: Address) {
  const automation = await getAutomationById(automationId, walletAddress);
  if (!automation) {
    throw new Error("Automation not found.");
  }

  const result = await runGmailInstruction({
    walletAddress,
    instruction: automation.instruction,
    enforceConfirmation: shouldRequireConfirmationForAutomation({
      requiredConfirmation: automation.required_confirmation,
      actionRequiresConfirmation: false
    })
  });

  await insertAutomationRunHistory({
    automationId: automation.id,
    status: result.confirmations.length > 0 ? "requires_confirmation" : result.errors.length > 0 ? "failed" : "success",
    resultSummary: result.responseText,
    actionsProposed: result.proposedActions.length,
    actionsExecuted: result.executedActions.length,
    confirmationsRequired: result.confirmations.length
  });

  return result;
}

export async function runDueAutomations() {
  const due = await listDueAutomations(20);
  const results: Array<{ automationId: string; status: string; summary: string }> = [];

  for (const automation of due) {
    try {
      const result = await runGmailInstruction({
        walletAddress: automation.wallet_address as Address,
        instruction: automation.instruction,
        enforceConfirmation: automation.required_confirmation
      });

      const status = result.confirmations.length > 0 ? "requires_confirmation" : result.errors.length > 0 ? "failed" : "success";

      await insertAutomationRunHistory({
        automationId: automation.id,
        status,
        resultSummary: result.responseText,
        actionsProposed: result.proposedActions.length,
        actionsExecuted: result.executedActions.length,
        confirmationsRequired: result.confirmations.length
      });

      if (automation.schedule) {
        const nextRun = computeNextRun(automation.schedule);
        await updateAutomationNextRun(automation.id, nextRun);
      }

      results.push({ automationId: automation.id, status, summary: result.responseText });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Automation execution failed.";
      await insertAutomationRunHistory({
        automationId: automation.id,
        status: "failed",
        resultSummary: message,
        actionsProposed: 0,
        actionsExecuted: 0,
        confirmationsRequired: 0
      });
      results.push({ automationId: automation.id, status: "failed", summary: message });
    }
  }

  return results;
}

export async function updateAutomationNextRun(automationId: string, nextRunAt: Date) {
  const { dbQuery } = await import("./db");
  await dbQuery("update automations set next_run_at = $2, last_run_at = now(), updated_at = now() where id = $1", [
    automationId,
    nextRunAt
  ]);
}

export async function getAutomationsForWallet(walletAddress: Address, skillSlug: string) {
  return listAutomations(walletAddress, skillSlug);
}

export async function getAutomationHistory(automationId: string) {
  return listAutomationRunHistory(automationId);
}

export async function setAutomationStatus(automationId: string, walletAddress: Address, status: "active" | "paused") {
  return updateAutomationStatus(automationId, walletAddress, status);
}
