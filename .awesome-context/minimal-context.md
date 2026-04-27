# Minimal Context

Generated at: 2026-04-27T13:50:43.067Z
Root: D:\Github\openalley

## Recently Changed Files
- apps/skills-marketplace/app/api/auth/wallet/verify/route.ts
- packages/web3/src/marketplace-contract.ts
- apps/skills-marketplace/lib/license-utils.ts
- apps/skills-marketplace/lib/permission-mapping.ts
- apps/skills-marketplace/tests/helpers/automation-scheduler.test.ts
- apps/skills-marketplace/tests/helpers/gmail-runtime.test.ts
- apps/skills-marketplace/tests/helpers/license-utils.test.ts
- apps/skills-marketplace/tests/helpers/permission-mapping.test.ts

## Directly Related Files
- apps/skills-marketplace/lib/automation-scheduler.ts
- apps/skills-marketplace/lib/gmail-runtime.ts
- packages/web3/src/web3-client.ts

## Relevant Test Files
- apps/skills-marketplace/tests/helpers/automation-scheduler.test.ts
- apps/skills-marketplace/tests/helpers/gmail-runtime.test.ts
- apps/skills-marketplace/tests/helpers/license-utils.test.ts
- apps/skills-marketplace/tests/helpers/permission-mapping.test.ts

## Short File Summaries
### apps/skills-marketplace/app/api/auth/wallet/verify/route.ts
- Declares const bodySchema.
- Defines export async function POST(request: NextRequest).
- Declares const payload.

### packages/web3/src/marketplace-contract.ts
- Declares export const agentSkillMarketplaceAbi.
- Defines export function getMarketplaceAddress(): Address | undefined.
- Declares const address.

### apps/skills-marketplace/lib/license-utils.ts
- Defines export function shouldTrustCachedLicense(input: { checkedAt: Date; maxAgeMinutes?: number }).
- Declares const maxAge.

### apps/skills-marketplace/lib/permission-mapping.ts
- Defines export function mapGoogleScopesToPermissions(scopes: string[]): SkillPermission[].

### apps/skills-marketplace/tests/helpers/automation-scheduler.test.ts
- Declares const base.
- Declares const next.

### apps/skills-marketplace/tests/helpers/gmail-runtime.test.ts
- Declares const action.
- Declares const action.

### apps/skills-marketplace/tests/helpers/license-utils.test.ts
- Declares const checkedAt.
- Declares const checkedAt.

### apps/skills-marketplace/tests/helpers/permission-mapping.test.ts
- Declares const permissions.

### apps/skills-marketplace/lib/automation-scheduler.ts
- Defines export function computeNextRun(schedule: string, fromDate = new Date()).
- Declares const interval.
- Defines export function shouldRequireConfirmationForAutomation(input:.

### apps/skills-marketplace/lib/gmail-runtime.ts
- Defines type type ClassifiedInstruction.
- Defines export function classifyGmailInstruction(message: string): ClassifiedInstruction.
- Declares const text.

### packages/web3/src/web3-client.ts
- Defines type type PublishOnchainInput.
- Defines type type BuyLicenseInput.
- Defines function getProvider().
