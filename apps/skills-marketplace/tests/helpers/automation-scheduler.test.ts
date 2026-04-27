import assert from "node:assert/strict";
import test from "node:test";
import { computeNextRun, shouldRequireConfirmationForAutomation } from "../../lib/automation-scheduler";

test("computeNextRun returns a future date for cron expression", () => {
  const base = new Date("2026-01-01T00:00:00.000Z");
  const next = computeNextRun("0 8 * * *", base);
  assert.ok(next.getTime() > base.getTime());
});

test("automation confirmation policy enforces either automation or action requirement", () => {
  assert.equal(
    shouldRequireConfirmationForAutomation({ requiredConfirmation: true, actionRequiresConfirmation: false }),
    true
  );
  assert.equal(
    shouldRequireConfirmationForAutomation({ requiredConfirmation: false, actionRequiresConfirmation: true }),
    true
  );
  assert.equal(
    shouldRequireConfirmationForAutomation({ requiredConfirmation: false, actionRequiresConfirmation: false }),
    false
  );
});
