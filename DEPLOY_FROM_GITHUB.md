# Deploy From GitHub To Vercel

This guide covers the full path from pushing code to GitHub to deploying all OpenAlley apps on Vercel.

## What You Will Deploy

- `apps/openalley-web` -> `openalley.store`
- `apps/skills-marketplace` -> `skills.openalley.store`
- `apps/agents-web` -> `agents.openalley.store`

Each app is deployed as a separate Vercel project from the same monorepo.

## 1. Push The Repository To GitHub

From repo root:

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm contracts:test
pnpm --filter @openalley/skills-marketplace test:helpers
```

Then commit and push:

```bash
git add .
git commit -m "prepare monorepo for vercel deployment"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## 2. Create 3 Vercel Projects From One Repo

In Vercel:

1. Click `Add New...` -> `Project`.
2. Import your GitHub repository.
3. Create one project per app using these root directories:
   - `apps/openalley-web`
   - `apps/skills-marketplace`
   - `apps/agents-web`

Use the same settings for each project unless noted.

### Recommended Build Settings

- Install Command: `pnpm install --frozen-lockfile`
- Build Command: `pnpm build`
- Output Directory: leave default for Next.js

If Vercel auto-detects Next.js correctly, keep defaults and only verify they match the above behavior.

## 3. Configure Domains

Assign domains in Vercel project settings:

- OpenAlley web project -> `openalley.store`
- Skills marketplace project -> `skills.openalley.store`
- Agents web project -> `agents.openalley.store`

Update DNS records at your DNS provider to point each domain/subdomain to Vercel.

## 4. Configure Environment Variables

Set variables per project in `Settings -> Environment Variables`.

### openalley-web

- `NEXT_PUBLIC_APP_URL=https://openalley.store`

### agents-web

- `NEXT_PUBLIC_APP_URL=https://agents.openalley.store`

### skills-marketplace (required)

- `BASE_SEPOLIA_RPC_URL`
- `NEXT_PUBLIC_MARKETPLACE_ADDRESS`
- `NEXT_PUBLIC_DEFAULT_CHAIN=baseSepolia`
- `GMAIL_MANAGER_ONCHAIN_SKILL_ID`
- `NEXT_PUBLIC_APP_URL=https://skills.openalley.store`
- `NEXT_PUBLIC_IPFS_GATEWAY=https://ipfs.io/ipfs/`
- `GOOGLE_OAUTH_CLIENT_ID`
- `GOOGLE_OAUTH_CLIENT_SECRET`
- `GOOGLE_OAUTH_REDIRECT_URI=https://skills.openalley.store/api/integrations/gmail/callback`
- `DATABASE_URL`
- `DB_SSL_INSECURE=false` (recommended; set `true` only if your provider requires insecure TLS)
- `ENCRYPTION_SECRET` (minimum 32 chars)
- `CRON_SECRET` (minimum 16 chars)
- `PINATA_JWT`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (optional)

Important:

- Add env vars to `Production` and `Preview` as needed.
- Trigger a redeploy after adding or changing env vars.

## 5. Deploy Contract On Base Sepolia

From repo root:

```bash
pnpm exec hardhat keystore set BASE_SEPOLIA_RPC_URL
pnpm exec hardhat keystore set BASE_SEPOLIA_PRIVATE_KEY
pnpm contracts:deploy:base-sepolia
```

Take the deployed contract address and set:

- `NEXT_PUBLIC_MARKETPLACE_ADDRESS` in `skills-marketplace` project.

Optional verification:

```bash
pnpm --filter @openalley/contracts verify:base-sepolia <DEPLOYED_CONTRACT_ADDRESS>
```

## 6. Run Database Migrations

Provision your Postgres instance (Neon, Supabase, Vercel Postgres, etc.), set `DATABASE_URL`, then run migration:

```bash
pnpm --filter @openalley/skills-marketplace db:migrate
```

Migration source:

- `apps/skills-marketplace/db/migrations/001_live_alpha.sql`

## 7. Configure Google OAuth For Production

In Google Cloud Console:

1. Configure OAuth consent screen.
2. Add authorized redirect URI:
   - `https://skills.openalley.store/api/integrations/gmail/callback`
3. Enable Gmail API.

Ensure the client ID/secret in Vercel match this app and redirect URI.

## 8. Cron Automation Route

The skills app already includes:

- `apps/skills-marketplace/vercel.json` with a 10-minute cron schedule.

The cron endpoint requires bearer auth and expects:

- `Authorization: Bearer <CRON_SECRET>`

On Vercel, set `CRON_SECRET` in project env vars so scheduled invocations authenticate correctly.

## 9. Deploy Order (Recommended)

1. `openalley-web` (safe first deploy)
2. `agents-web` (safe first deploy)
3. `skills-marketplace` after contract + DB + OAuth + secrets are ready

## 10. Post-Deploy Validation Checklist

### openalley-web

- Home page loads on `openalley.store`.
- Product links route to correct domains.

### agents-web

- Placeholder page loads on `agents.openalley.store`.

### skills-marketplace

- Landing, marketplace, and skill detail pages load.
- Wallet connect works in browser.
- Onchain buy flow opens wallet.
- Gmail OAuth connect/callback succeeds.
- Workspace route loads for licensed wallet.
- Cron route returns 401 without proper authorization.
- Cron route returns success with valid bearer token.

## 11. Ongoing GitHub-Based Deploy Flow

After first setup, your release flow is:

```bash
git checkout main
git pull
# make changes
pnpm typecheck && pnpm build && pnpm contracts:test
git add .
git commit -m "your change"
git push
```

Vercel will automatically create preview deployments for PRs and production deployments for pushes/merges to your production branch.
