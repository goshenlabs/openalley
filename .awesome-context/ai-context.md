# AI Context

Generated at: 2026-04-27T13:50:43.071Z

## Top Priorities
- Repeatable task playbooks (build, test, release, deploy).
- Build web app: `npm run build`
- apps/agents-web#build: next build
- apps/openalley-web#build: next build
- packages/contracts#test: hardhat test
- packages/contracts#build: hardhat build
- Test contracts: `npm run contracts:test`
- apps/skills-marketplace#build: next build
- Build contracts: `npm run contracts:build`
- root#contracts:test: pnpm --filter @openalley/contracts test

## Preferences
- Team coding preferences, style, and constraints.
- Update .awesome-context files after meaningful product or architecture changes.
- <!-- awesome-context-engine:scan:end -->
- <!-- awesome-context-engine:scan:start -->
- Auto-Scanned Preferences
- Preserve these in all generated changes.
- Prefer reproducible scripts from npm scripts before ad-hoc shell commands.

## Memory
- Regenerate this baseline with `awesome-context-engine scan` after major architecture changes.
- Repository: openalley.
- Primary languages: Markdown.
- Repository size snapshot: 5 files across 2 directories.
- Core app routes: `/`, `/marketplace`, `/skill/[slug]`, `/publish`, `/dashboard`, `/developer`.
- Manual Project Context
- Auto-Scanned Repository Context
- Update after meaningful project changes.
- Keep concise, reusable context for future tasks.
- Largest directories: .clinerules (1 files), .continue (1 files), .github (1 files), AGENTS.md (1 files), CLAUDE.md (1 files).

## Decisions
- 2026-04-27: Used Hardhat 3 with viem and Base Sepolia defaults for contract deployment/testing to align the Solidity workspace with the web3 client.
- 2026-04-26: Adopted awesome-context-engine repository scanning to bootstrap context for existing repositories.
- 2026-04-26: Standardized onboarding flow so `init` performs a baseline scan and sync automatically for openalley.
- Auto-Scanned Decisions
- Include date and impact.
- Record important technical/product decisions and rationale.
- 2026-04-27: Added a Pinata-backed IPFS API route with a local preview-CID fallback so development does not require committed secrets.
- 2026-04-27: Built the MVP as a Next.js App Router dapp with code-native UI and shared typed skill metadata so demo pages can later be swapped to indexed contract reads.

## Workflows
- Repeatable task playbooks (build, test, release, deploy).
- Build web app: `npm run build`
- Test contracts: `npm run contracts:test`
- Build contracts: `npm run contracts:build`
- Deploy marketplace to Base Sepolia: `npm run contracts:deploy:base-sepolia`
- Start web app: `npm run dev`
- Typecheck: `npm run typecheck`
- Install dependencies: npm install

## Project Map Highlights
- apps/agents-web#build: next build
- apps/openalley-web#build: next build
- packages/contracts#test: hardhat test
- packages/contracts#build: hardhat build
- apps/skills-marketplace#build: next build
- root#contracts:test: pnpm --filter @openalley/contracts test
- root#contracts:build: pnpm --filter @openalley/contracts build
- apps/skills-marketplace#test:helpers: tsx --test tests/helpers/**/*.test.ts

## Minimal Context Highlights
- Defines export function shouldRequireConfirmationForAutomation(input:.
- Defines export function shouldTrustCachedLicense(input: { checkedAt: Date; maxAgeMinutes?: number }).
- apps/skills-marketplace/tests/helpers/gmail-runtime.test.ts
- apps/skills-marketplace/tests/helpers/license-utils.test.ts
- apps/skills-marketplace/tests/helpers/permission-mapping.test.ts
- apps/skills-marketplace/tests/helpers/automation-scheduler.test.ts
- Root: D:\Github\openalley
- Defines export async function POST(request: NextRequest).
- Defines export function getMarketplaceAddress(): Address | undefined.
- Defines export function computeNextRun(schedule: string, fromDate = new Date()).

## Notes
- Use this file first for quick AI context.
- Regenerate after meaningful repository or process changes.
