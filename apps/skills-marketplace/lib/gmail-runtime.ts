import type { RiskLevel, SkillAction, SkillActionType, SkillExecutionResult } from "@openalley/types/marketplace";
import {
  gmailCreateDraft,
  gmailGetMessage,
  gmailListUnread,
  gmailModifyMessage,
  gmailSearch,
  gmailSendMessage
} from "./gmail-client";

type ClassifiedInstruction = {
  actionType: SkillActionType;
  summary: string;
  input: Record<string, unknown>;
};

const riskyActionTypes: SkillActionType[] = ["send_email", "delete_email", "bulk_archive", "bulk_label"];

export function classifyGmailInstruction(message: string): ClassifiedInstruction {
  const text = message.trim();
  const lower = text.toLowerCase();

  if (lower.includes("summarize") && lower.includes("unread")) {
    return {
      actionType: "summarize_unread",
      summary: "Summarize unread emails",
      input: { maxResults: 10 }
    };
  }

  if (lower.includes("search") || lower.includes("find email")) {
    const query = text.replace(/^(search|find email[s]?)/i, "").trim() || "in:anywhere";
    return {
      actionType: "search_emails",
      summary: `Search emails with query: ${query}`,
      input: { query, maxResults: 10 }
    };
  }

  if (lower.includes("draft")) {
    return {
      actionType: "draft_reply",
      summary: "Create a Gmail draft",
      input: { rawMessage: text }
    };
  }

  if (lower.includes("archive") && lower.includes("bulk")) {
    return {
      actionType: "bulk_archive",
      summary: "Bulk archive emails",
      input: { query: "in:inbox older_than:30d", maxResults: 20 }
    };
  }

  if (lower.includes("archive")) {
    return {
      actionType: "archive_emails",
      summary: "Archive a matching email",
      input: { query: "in:inbox", maxResults: 1 }
    };
  }

  if (lower.includes("label") && lower.includes("bulk")) {
    return {
      actionType: "bulk_label",
      summary: "Bulk label emails",
      input: { query: "in:inbox", maxResults: 20, labelId: "STARRED" }
    };
  }

  if (lower.includes("label")) {
    return {
      actionType: "label_emails",
      summary: "Label a matching email",
      input: { query: "in:inbox", maxResults: 1, labelId: "STARRED" }
    };
  }

  if (lower.includes("attachment")) {
    return {
      actionType: "find_attachments",
      summary: "Find emails with attachments",
      input: { query: "has:attachment", maxResults: 10 }
    };
  }

  if (lower.includes("send email") || lower.startsWith("send ")) {
    return {
      actionType: "send_email",
      summary: "Send an email",
      input: { rawMessage: text }
    };
  }

  if (lower.includes("delete")) {
    return {
      actionType: "delete_email",
      summary: "Delete a matching email",
      input: { query: "in:trash", maxResults: 1 }
    };
  }

  return {
    actionType: "summarize_unread",
    summary: "Summarize unread emails",
    input: { maxResults: 10 }
  };
}

export function actionRiskLevel(actionType: SkillActionType): RiskLevel {
  if (actionType === "send_email" || actionType === "delete_email") return "High";
  if (actionType === "bulk_archive" || actionType === "bulk_label") return "Critical";
  if (actionType === "label_emails" || actionType === "archive_emails" || actionType === "draft_reply") return "Medium";
  return "Low";
}

export function actionRequiresConfirmation(actionType: SkillActionType) {
  return riskyActionTypes.includes(actionType);
}

export function mapInstructionToAction(message: string): SkillAction {
  const classified = classifyGmailInstruction(message);

  return {
    id: crypto.randomUUID(),
    type: classified.actionType,
    summary: classified.summary,
    riskLevel: actionRiskLevel(classified.actionType),
    requiresConfirmation: actionRequiresConfirmation(classified.actionType),
    input: classified.input,
    createdAt: new Date().toISOString()
  };
}

function toRawMime(messageText: string) {
  const from = "me";
  const to = "me";
  const subject = "OpenAlley draft";
  const body = messageText;
  return `From: ${from}\r\nTo: ${to}\r\nSubject: ${subject}\r\n\r\n${body}`;
}

async function firstMessageIdForQuery(accessToken: string, query: string, maxResults: number) {
  const search = await gmailSearch(accessToken, query, maxResults);
  return search.messages?.[0]?.id;
}

export async function executeGmailAction(accessToken: string, action: SkillAction, sendScopeEnabled: boolean) {
  switch (action.type) {
    case "summarize_unread": {
      const unread = await gmailListUnread(accessToken, Number(action.input.maxResults ?? 10));
      const summaries: Array<{ id: string; snippet: string; subject: string }> = [];

      for (const message of unread.messages ?? []) {
        const detail = await gmailGetMessage(accessToken, message.id);
        const subject =
          detail.payload?.headers?.find((header) => header.name.toLowerCase() === "subject")?.value ?? "(no subject)";
        summaries.push({ id: detail.id, snippet: detail.snippet, subject });
      }

      return {
        ...action,
        output: { summaries }
      };
    }
    case "search_emails": {
      const result = await gmailSearch(accessToken, String(action.input.query ?? "in:anywhere"), Number(action.input.maxResults ?? 10));
      return {
        ...action,
        output: { messages: result.messages ?? [] }
      };
    }
    case "find_attachments": {
      const result = await gmailSearch(accessToken, String(action.input.query ?? "has:attachment"), Number(action.input.maxResults ?? 10));
      return {
        ...action,
        output: { messages: result.messages ?? [] }
      };
    }
    case "draft_reply": {
      const rawMime = toRawMime(String(action.input.rawMessage ?? "Draft created from OpenAlley workspace."));
      const draft = await gmailCreateDraft(accessToken, rawMime);
      return {
        ...action,
        output: { draftId: draft.id }
      };
    }
    case "archive_emails":
    case "bulk_archive": {
      const query = String(action.input.query ?? "in:inbox");
      const maxResults = Number(action.input.maxResults ?? 1);
      const search = await gmailSearch(accessToken, query, maxResults);

      const modified: string[] = [];
      for (const message of search.messages ?? []) {
        await gmailModifyMessage(accessToken, message.id, { removeLabelIds: ["INBOX"] });
        modified.push(message.id);
      }

      return {
        ...action,
        output: { archivedMessageIds: modified }
      };
    }
    case "label_emails":
    case "bulk_label": {
      const query = String(action.input.query ?? "in:inbox");
      const maxResults = Number(action.input.maxResults ?? 1);
      const labelId = String(action.input.labelId ?? "STARRED");
      const search = await gmailSearch(accessToken, query, maxResults);

      const modified: string[] = [];
      for (const message of search.messages ?? []) {
        await gmailModifyMessage(accessToken, message.id, { addLabelIds: [labelId] });
        modified.push(message.id);
      }

      return {
        ...action,
        output: { labeledMessageIds: modified, labelId }
      };
    }
    case "delete_email": {
      const messageId = await firstMessageIdForQuery(
        accessToken,
        String(action.input.query ?? "in:inbox"),
        Number(action.input.maxResults ?? 1)
      );

      if (!messageId) {
        return {
          ...action,
          output: { deleted: false, reason: "No matching message found." }
        };
      }

      await gmailModifyMessage(accessToken, messageId, { addLabelIds: ["TRASH"] });

      return {
        ...action,
        output: { deleted: true, messageId }
      };
    }
    case "send_email": {
      if (!sendScopeEnabled) {
        throw new Error("Gmail send scope is not enabled for this integration.");
      }

      const rawMime = toRawMime(String(action.input.rawMessage ?? "Sent from OpenAlley workspace."));
      const sent = await gmailSendMessage(accessToken, rawMime);
      return {
        ...action,
        output: { sentMessageId: sent.id }
      };
    }
    default:
      throw new Error(`Unsupported Gmail action type: ${String(action.type)}`);
  }
}

export function buildExecutionResult(input: {
  responseText: string;
  proposedActions?: SkillAction[];
  executedActions?: SkillAction[];
  confirmations?: Array<unknown>;
  errors?: string[];
}): SkillExecutionResult {
  return {
    id: crypto.randomUUID(),
    status: input.errors?.length ? "failed" : input.confirmations?.length ? "requires_confirmation" : "executed",
    responseText: input.responseText,
    proposedActions: input.proposedActions ?? [],
    executedActions: input.executedActions ?? [],
    confirmations: (input.confirmations ?? []) as SkillExecutionResult["confirmations"],
    errors: input.errors ?? [],
    createdAt: new Date().toISOString()
  };
}
