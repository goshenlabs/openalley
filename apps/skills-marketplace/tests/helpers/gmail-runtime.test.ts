import assert from "node:assert/strict";
import test from "node:test";
import { actionRequiresConfirmation, classifyGmailInstruction } from "../../lib/gmail-runtime";

test("classifyGmailInstruction maps summarize unread", () => {
  const action = classifyGmailInstruction("summarize unread emails from this morning");
  assert.equal(action.actionType, "summarize_unread");
});

test("classifyGmailInstruction maps search intent", () => {
  const action = classifyGmailInstruction("search invoices from acme");
  assert.equal(action.actionType, "search_emails");
});

test("confirmation-required logic flags risky actions", () => {
  assert.equal(actionRequiresConfirmation("send_email"), true);
  assert.equal(actionRequiresConfirmation("bulk_archive"), true);
  assert.equal(actionRequiresConfirmation("summarize_unread"), false);
});
