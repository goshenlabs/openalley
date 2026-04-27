import type { SkillPermission } from "@openalley/types/marketplace";

const scopeToPermissionName: Record<string, string> = {
  "https://www.googleapis.com/auth/gmail.readonly": "Read emails",
  "https://www.googleapis.com/auth/gmail.modify": "Modify labels and archive",
  "https://www.googleapis.com/auth/gmail.compose": "Create drafts",
  "https://www.googleapis.com/auth/gmail.send": "Send emails"
};

export function mapGoogleScopesToPermissions(scopes: string[]): SkillPermission[] {
  return scopes
    .filter((scope) => scopeToPermissionName[scope])
    .map((scope) => ({
      name: scopeToPermissionName[scope],
      scope,
      requirement: scope.endsWith("gmail.send") ? "Optional" : "Required",
      reason: scope.endsWith("gmail.send")
        ? "Allows explicit send actions after user opt-in."
        : "Required for Gmail Manager runtime features."
    }));
}
