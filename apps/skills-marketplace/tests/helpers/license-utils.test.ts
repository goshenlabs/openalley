import assert from "node:assert/strict";
import test from "node:test";
import { shouldTrustCachedLicense } from "../../lib/license-utils";

test("license cache trust window accepts fresh checks", () => {
  const checkedAt = new Date(Date.now() - 60_000);
  assert.equal(shouldTrustCachedLicense({ checkedAt, maxAgeMinutes: 5 }), true);
});

test("license cache trust window rejects stale checks", () => {
  const checkedAt = new Date(Date.now() - 10 * 60_000);
  assert.equal(shouldTrustCachedLicense({ checkedAt, maxAgeMinutes: 5 }), false);
});
