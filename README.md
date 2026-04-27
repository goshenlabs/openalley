# OpenAlley Monorepo

OpenAlley is the app store for AI agents. This repository is a live-alpha pnpm monorepo for three OpenAlley surfaces:

- OpenAlley main brand site
- AI Agent Skill Marketplace with hosted runtime
- Future AI Agents product

## Domain Mapping

- `openalley.store` -> OpenAlley main landing page
- `skills.openalley.store` -> AI Agent Skill Marketplace + hosted skill runtime + automations
- `agents.openalley.store` -> AI Agent Builder (future product)

## Monorepo Structure

```text
apps/
  openalley-web/        # OpenAlley mother landing page
  skills-marketplace/   # Marketplace, hosted skill runtime, Gmail OAuth, automations
  agents-web/           # AI Agent Builder placeholder app

packages/
  ui/                   # Shared UI components
  config/               # Shared Tailwind/PostCSS/TS config
  web3/                 # Wallet, chain, contract helpers
  contracts/            # Solidity contracts, Hardhat config, deploy scripts, tests
  types/                # Shared TypeScript types
  data/                 # Shared seed/catalog data
```

## Product Flow

Core live-alpha flow:

1. Buy skill on Base Sepolia
2. Authenticate wallet session in the marketplace
3. Connect required integrations such as Gmail through real Google OAuth
4. Open the hosted workspace for the purchased skill
5. Chat with the skill and execute live Gmail actions
6. Approve or reject risky actions through confirmations
7. Create scheduled or manual automations
8. Execute automation runs through Vercel Cron

## Live Services

- Vercel for deployment and server routes
- Base Sepolia for contract deployment and license ownership
- Google OAuth for Gmail account connection
- Gmail API for live mailbox actions
- Pinata for real IPFS pinning
- Postgres-compatible database such as Supabase, Neon, or Vercel Postgres
- Vercel Cron for scheduled automation checks

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Solidity + Hardhat 3 + viem
- Base Sepolia
- Postgres via `pg`
- Google OAuth + Gmail REST API
- IPFS pinning via Pinata API
- Vercel Cron

## Prerequisites

- Node.js 20+
- pnpm 10+

## Setup

```bash
pnpm install
cp apps/skills-marketplace/.env.example apps/skills-marketplace/.env.local
```

Run database migrations before starting the hosted runtime:

```bash
pnpm --filter @openalley/skills-marketplace db:migrate
```

## Local Development

Run each app from the workspace root:

```bash
pnpm dev:openalley
pnpm dev:skills
pnpm dev:agents
```

Local ports:

- OpenAlley web: `http://localhost:3000`
- Skills marketplace: `http://localhost:8356`
- Agents placeholder: `http://localhost:3002`

Hosted Gmail Manager workspace route:

- `http://localhost:8356/workspace/gmail-inbox-summarizer`

## Build And Validation

```bash
pnpm typecheck
pnpm build
pnpm contracts:test
pnpm --filter @openalley/skills-marketplace test:helpers
```

## Contracts Workflow

Build contracts:

```bash
pnpm contracts:build
```

Run tests:

```bash
pnpm contracts:test
```

Deploy to Base Sepolia:

```bash
pnpm exec hardhat keystore set BASE_SEPOLIA_RPC_URL
pnpm exec hardhat keystore set BASE_SEPOLIA_PRIVATE_KEY
pnpm contracts:deploy:base-sepolia
```

Verify on Basescan after deployment:

```bash
pnpm --filter @openalley/contracts verify:base-sepolia <DEPLOYED_CONTRACT_ADDRESS>
```

## Smart Contract

`AgentSkillMarketplace.sol` supports:

- publishing skills
- updating skills
- buying licenses
- publisher tracking
- price storage
- category storage
- IPFS metadata + package CID storage
- active status changes
- onchain license ownership checks

## Hosted Skill Runtime

The live-alpha hosted runtime currently focuses on Gmail Manager.

Supported live Gmail operations:

- summarize unread emails
- search emails
- draft replies
- label emails
- archive emails
- find attachments
- send email when send scope is explicitly enabled

Risky actions requiring confirmation:

- send email
- delete email
- bulk archive
- bulk labeling

Workspace surfaces:

- Overview
- Chat
- Integrations
- Automations
- Action History
- Pending Confirmations

## Automations

Automation trigger types:

- scheduled
- event-triggered
- manual

The monorepo includes:

- automation persistence in Postgres
- manual execution API
- pause/resume API
- automation run history
- Vercel Cron endpoint at `/api/cron/automations`

## Database

Database migration path:

- `apps/skills-marketplace/db/migrations/001_live_alpha.sql`

Schema includes:

- users
- wallet_accounts
- skills
- licenses
- integrations
- oauth_tokens
- wallet_nonces
- skill_conversations
- skill_messages
- skill_actions
- confirmations
- automations
- automation_runs

## Environment Variables

Skills marketplace app requires:

- `BASE_SEPOLIA_RPC_URL`
- `NEXT_PUBLIC_MARKETPLACE_ADDRESS`
- `NEXT_PUBLIC_DEFAULT_CHAIN`
- `GMAIL_MANAGER_ONCHAIN_SKILL_ID`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_IPFS_GATEWAY`
- `GOOGLE_OAUTH_CLIENT_ID`
- `GOOGLE_OAUTH_CLIENT_SECRET`
- `GOOGLE_OAUTH_REDIRECT_URI`
- `DATABASE_URL`
- `ENCRYPTION_SECRET`
- `CRON_SECRET`
- `PINATA_JWT`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (optional)

Contracts package requires:

- `BASE_SEPOLIA_RPC_URL`
- `BASE_SEPOLIA_PRIVATE_KEY`
- `BASESCAN_API_KEY` (optional for verification)

## Vercel Deployment

For a full push-to-production runbook, see [DEPLOY_FROM_GITHUB.md](DEPLOY_FROM_GITHUB.md).

Deploy each Next.js app as a separate Vercel project:

1. `apps/openalley-web`
2. `apps/skills-marketplace`
3. `apps/agents-web`

Recommended Vercel settings:

1. Root directory per app project should point to its `apps/...` folder.
2. Install command: `pnpm install --frozen-lockfile`
3. Build command: `pnpm build`
4. Output command: default Next.js output

For `apps/skills-marketplace`:

1. Configure all required environment variables in Vercel Project Settings.
2. Keep the cron route protected with `CRON_SECRET`.
3. The included [apps/skills-marketplace/vercel.json](apps/skills-marketplace/vercel.json) schedules the automation check route.
4. Point Google OAuth redirect URI to `https://skills.openalley.store/api/integrations/gmail/callback`.

## Security Notes

- OAuth tokens are never exposed to the frontend.
- Tokens are encrypted before database storage.
- Gmail API calls run only on the server.
- Wallet session is required for protected skill operations.
- Onchain license ownership is checked before hosted workspace access.
- Risky actions require confirmation.
- Permission scopes are shown before Gmail connection.
- Action history is persisted for auditability.

## Environment

Never commit `.env`, private keys, API tokens, or wallet seed material.

## Known Limitations

- The live alpha currently implements one hosted skill workflow deeply: Gmail Manager.
- Wallet auth uses signed session cookies rather than SIWE-specific typed message flows.
- Gmail action classification is rule-based and should be upgraded to a stronger planner before production scale.
- Event-triggered automations are modeled but not yet backed by inbound webhook integrations.
- Skill catalog still contains seeded data for discovery UI, while the protected hosted path is live-service based.

## Recommended Next Steps

1. Replace seeded marketplace listings with indexed onchain + database-backed publishing records.
2. Add a real wallet connector UI such as RainbowKit or Reown AppKit if you want broader wallet coverage.
3. Add row-level security and managed auth if deploying on Supabase.
4. Add email/webhook notifications for pending confirmations.
5. Add production observability for cron runs, Gmail API failures, and OAuth refresh failures.
