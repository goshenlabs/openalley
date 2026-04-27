import type { Address, SkillAction, SkillExecutionResult } from "@openalley/types/marketplace";
import { checkWalletLicense } from "./license";
import {
  createConfirmation,
  ensureConversation,
  ensureUserForWallet,
  persistSkillAction,
  updateConfirmationStatus,
  getPendingConfirmation
} from "./repositories";
import { getGoogleAccessToken } from "./gmail-client";
import { buildExecutionResult, executeGmailAction, mapInstructionToAction } from "./gmail-runtime";
import { getGmailManagerSkill } from "./skills";

export async function requireGmailSkillLicense(walletAddress: Address) {
  const skill = getGmailManagerSkill();
  const licensed = await checkWalletLicense(skill.onchainId, walletAddress);
  if (!licensed) {
    throw new Error("This wallet does not own a valid onchain license for Gmail Manager.");
  }

  return skill;
}

export async function runGmailInstruction(input: {
  walletAddress: Address;
  instruction: string;
  enforceConfirmation?: boolean;
}): Promise<SkillExecutionResult> {
  const skill = await requireGmailSkillLicense(input.walletAddress);
  const userId = await ensureUserForWallet(input.walletAddress);
  const conversationId = await ensureConversation(userId, input.walletAddress, skill.slug);

  await persistSkillAction({
    userId,
    walletAddress: input.walletAddress,
    skillSlug: skill.slug,
    conversationId,
    role: "user",
    content: input.instruction
  });

  const action = mapInstructionToAction(input.instruction);
  const requireConfirmation = input.enforceConfirmation || action.requiresConfirmation;

  if (requireConfirmation) {
    const confirmationId = await createConfirmation({
      userId,
      walletAddress: input.walletAddress,
      skillSlug: skill.slug,
      action
    });

    await persistSkillAction({
      userId,
      walletAddress: input.walletAddress,
      skillSlug: skill.slug,
      conversationId,
      role: "assistant",
      content: `Action ${action.type} requires confirmation before execution.`,
      action,
      status: "pending"
    });

    return buildExecutionResult({
      responseText: "This action requires confirmation before execution.",
      proposedActions: [action],
      confirmations: [
        {
          id: confirmationId,
          userId,
          walletAddress: input.walletAddress,
          skillSlug: skill.slug,
          action,
          status: "pending",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
    });
  }

  const { accessToken, sendScopeEnabled } = await getGoogleAccessToken(userId);
  const executedAction = await executeGmailAction(accessToken, action, sendScopeEnabled);

  await persistSkillAction({
    userId,
    walletAddress: input.walletAddress,
    skillSlug: skill.slug,
    conversationId,
    role: "assistant",
    content: `Executed action ${action.type} successfully.`,
    action: executedAction,
    status: "executed"
  });

  return buildExecutionResult({
    responseText: `Executed ${action.type}.`,
    proposedActions: [action],
    executedActions: [executedAction]
  });
}

export async function resolveGmailConfirmation(input: {
  walletAddress: Address;
  confirmationId: string;
  decision: "approve" | "reject";
}): Promise<SkillExecutionResult> {
  const pending = await getPendingConfirmation(input.confirmationId, input.walletAddress);

  if (!pending) {
    throw new Error("Confirmation was not found for this wallet.");
  }

  if (pending.status !== "pending") {
    throw new Error("Confirmation is no longer pending.");
  }

  if (input.decision === "reject") {
    await updateConfirmationStatus(input.confirmationId, "rejected");

    return buildExecutionResult({
      responseText: "Action rejected.",
      errors: [],
      proposedActions: [],
      executedActions: []
    });
  }

  const action = pending.action_payload as SkillAction;
  const { accessToken, sendScopeEnabled } = await getGoogleAccessToken(pending.user_id);
  const executedAction = await executeGmailAction(accessToken, action, sendScopeEnabled);

  await updateConfirmationStatus(input.confirmationId, "approved");

  return buildExecutionResult({
    responseText: `Approved and executed ${action.type}.`,
    proposedActions: [action],
    executedActions: [executedAction]
  });
}
