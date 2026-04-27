import type { Address, SkillAction, SkillAutomation } from "@openalley/types/marketplace";
import { dbQuery } from "./db";

export async function ensureUserForWallet(walletAddress: Address) {
  const normalized = walletAddress.toLowerCase();

  const existing = await dbQuery<{ id: string }>("select id from users where wallet_address = $1", [normalized]);
  if (existing.rows[0]) {
    return existing.rows[0].id;
  }

  const inserted = await dbQuery<{ id: string }>(
    `insert into users (wallet_address)
     values ($1)
     returning id`,
    [normalized]
  );

  await dbQuery(
    `insert into wallet_accounts (user_id, wallet_address, is_primary)
     values ($1, $2, true)
     on conflict (wallet_address) do nothing`,
    [inserted.rows[0].id, normalized]
  );

  return inserted.rows[0].id;
}

export async function persistSkillAction(input: {
  userId: string;
  walletAddress: Address;
  skillSlug: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  action?: SkillAction;
  status?: "pending" | "executed" | "failed";
}) {
  await dbQuery(
    `insert into skill_messages (conversation_id, role, content)
     values ($1, $2, $3)`,
    [input.conversationId, input.role, input.content]
  );

  if (!input.action) return;

  await dbQuery(
    `insert into skill_actions (
      user_id,
      wallet_address,
      skill_slug,
      conversation_id,
      action_type,
      summary,
      risk_level,
      requires_confirmation,
      status,
      input_payload,
      output_payload
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [
      input.userId,
      input.walletAddress.toLowerCase(),
      input.skillSlug,
      input.conversationId,
      input.action.type,
      input.action.summary,
      input.action.riskLevel,
      input.action.requiresConfirmation,
      input.status ?? "executed",
      JSON.stringify(input.action.input ?? {}),
      JSON.stringify(input.action.output ?? {})
    ]
  );
}

export async function ensureConversation(userId: string, walletAddress: Address, skillSlug: string) {
  const existing = await dbQuery<{ id: string }>(
    `select id from skill_conversations
     where user_id = $1 and wallet_address = $2 and skill_slug = $3
     order by updated_at desc
     limit 1`,
    [userId, walletAddress.toLowerCase(), skillSlug]
  );

  if (existing.rows[0]) {
    await dbQuery("update skill_conversations set updated_at = now() where id = $1", [existing.rows[0].id]);
    return existing.rows[0].id;
  }

  const inserted = await dbQuery<{ id: string }>(
    `insert into skill_conversations (user_id, wallet_address, skill_slug)
     values ($1, $2, $3)
     returning id`,
    [userId, walletAddress.toLowerCase(), skillSlug]
  );

  return inserted.rows[0].id;
}

export async function createConfirmation(input: {
  userId: string;
  walletAddress: Address;
  skillSlug: string;
  action: SkillAction;
}) {
  const inserted = await dbQuery<{ id: string }>(
    `insert into confirmations (
      user_id,
      wallet_address,
      skill_slug,
      action_payload,
      status
    ) values ($1,$2,$3,$4,'pending')
    returning id`,
    [input.userId, input.walletAddress.toLowerCase(), input.skillSlug, JSON.stringify(input.action)]
  );

  return inserted.rows[0].id;
}

export async function getPendingConfirmation(confirmationId: string, walletAddress: Address) {
  const result = await dbQuery<{
    id: string;
    user_id: string;
    skill_slug: string;
    action_payload: Record<string, unknown>;
    status: string;
  }>(
    `select id, user_id, skill_slug, action_payload, status
     from confirmations
     where id = $1 and wallet_address = $2`,
    [confirmationId, walletAddress.toLowerCase()]
  );

  return result.rows[0] ?? null;
}

export async function updateConfirmationStatus(confirmationId: string, status: "approved" | "rejected") {
  await dbQuery(
    `update confirmations set status = $2, updated_at = now() where id = $1`,
    [confirmationId, status]
  );
}

export async function listActionHistory(walletAddress: Address, skillSlug: string) {
  const result = await dbQuery<{
    id: string;
    action_type: string;
    summary: string;
    risk_level: string;
    status: string;
    created_at: string;
  }>(
    `select id, action_type, summary, risk_level, status, created_at
     from skill_actions
     where wallet_address = $1 and skill_slug = $2
     order by created_at desc
     limit 50`,
    [walletAddress.toLowerCase(), skillSlug]
  );

  return result.rows;
}

export async function listPendingConfirmations(walletAddress: Address, skillSlug: string) {
  const result = await dbQuery<{
    id: string;
    action_payload: Record<string, unknown>;
    status: string;
    created_at: string;
    updated_at: string;
  }>(
    `select id, action_payload, status, created_at, updated_at
     from confirmations
     where wallet_address = $1 and skill_slug = $2 and status = 'pending'
     order by created_at desc
     limit 20`,
    [walletAddress.toLowerCase(), skillSlug]
  );

  return result.rows;
}

export async function listAutomations(walletAddress: Address, skillSlug: string) {
  const result = await dbQuery<SkillAutomation & { skill_id: string }>(
    `select *
     from automations
     where wallet_address = $1 and skill_slug = $2
     order by created_at desc`,
    [walletAddress.toLowerCase(), skillSlug]
  );

  return result.rows;
}

export async function createAutomation(input: {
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
  nextRunAt?: Date;
}) {
  const inserted = await dbQuery<{ id: string }>(
    `insert into automations (
      user_id,
      wallet_address,
      skill_slug,
      skill_id,
      name,
      trigger_type,
      schedule,
      event_condition,
      instruction,
      required_confirmation,
      status,
      next_run_at
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'active',$11)
    returning id`,
    [
      input.userId,
      input.walletAddress.toLowerCase(),
      input.skillSlug,
      input.skillId.toString(),
      input.name,
      input.triggerType,
      input.schedule ?? null,
      input.eventCondition ?? null,
      input.instruction,
      input.requiredConfirmation,
      input.nextRunAt ?? null
    ]
  );

  return inserted.rows[0].id;
}

export async function updateAutomationStatus(automationId: string, walletAddress: Address, status: "active" | "paused") {
  await dbQuery(
    `update automations set status = $3, updated_at = now() where id = $1 and wallet_address = $2`,
    [automationId, walletAddress.toLowerCase(), status]
  );
}

export async function getAutomationById(automationId: string, walletAddress: Address) {
  const result = await dbQuery<{
    id: string;
    user_id: string;
    wallet_address: string;
    skill_slug: string;
    skill_id: string;
    name: string;
    trigger_type: "scheduled" | "event-triggered" | "manual";
    schedule: string | null;
    event_condition: string | null;
    instruction: string;
    required_confirmation: boolean;
    status: "active" | "paused";
  }>(
    `select * from automations where id = $1 and wallet_address = $2`,
    [automationId, walletAddress.toLowerCase()]
  );

  return result.rows[0] ?? null;
}

export async function listDueAutomations(limit = 25) {
  const result = await dbQuery<{
    id: string;
    user_id: string;
    wallet_address: string;
    skill_slug: string;
    skill_id: string;
    instruction: string;
    required_confirmation: boolean;
    schedule: string | null;
  }>(
    `select id, user_id, wallet_address, skill_slug, skill_id, instruction, required_confirmation, schedule
     from automations
     where status = 'active' and trigger_type = 'scheduled' and next_run_at <= now()
     order by next_run_at asc
     limit $1`,
    [limit]
  );

  return result.rows;
}

export async function insertAutomationRunHistory(input: {
  automationId: string;
  status: "success" | "failed" | "requires_confirmation";
  resultSummary: string;
  actionsProposed: number;
  actionsExecuted: number;
  confirmationsRequired: number;
}) {
  await dbQuery(
    `insert into automation_runs (
      automation_id,
      status,
      result_summary,
      actions_proposed,
      actions_executed,
      confirmations_required
    ) values ($1,$2,$3,$4,$5,$6)`,
    [
      input.automationId,
      input.status,
      input.resultSummary,
      input.actionsProposed,
      input.actionsExecuted,
      input.confirmationsRequired
    ]
  );
}

export async function listAutomationRunHistory(automationId: string) {
  const result = await dbQuery(
    `select id, automation_id, run_time, result_summary, status, actions_proposed, actions_executed, confirmations_required
     from automation_runs
     where automation_id = $1
     order by run_time desc
     limit 30`,
    [automationId]
  );

  return result.rows;
}
