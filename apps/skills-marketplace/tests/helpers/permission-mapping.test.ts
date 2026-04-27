import assert from "node:assert/strict";
import test from "node:test";
import { mapGoogleScopesToPermissions } from "../../lib/permission-mapping";

test("permission mapping includes known Gmail scopes", () => {
  const permissions = mapGoogleScopesToPermissions([
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/gmail.send"
  ]);

  assert.equal(permissions.length, 2);
  assert.equal(permissions[0].requirement, "Required");
  assert.equal(permissions[1].requirement, "Optional");
});
