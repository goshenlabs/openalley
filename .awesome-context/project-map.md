# Project Map

Generated at: 2026-04-27T13:50:43.015Z

## Repository Snapshot
- Total files: 136
- Total directories: 80
- Truncated scan: no

## Folder Tree (max depth 3)

```text
.
├── .continue/
│   └── context.md
├── .github/
│   └── copilot-instructions.md
├── .vscode/
│   └── tasks.json
├── apps/
│   ├── agents-web/
│   │   ├── app/
│   │   ├── .env.example
│   │   ├── next-env.d.ts
│   │   ├── next.config.ts
│   │   ├── package.json
│   │   ├── postcss.config.js
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   └── tsconfig.tsbuildinfo
│   ├── openalley-web/
│   │   ├── app/
│   │   ├── .env.example
│   │   ├── next-env.d.ts
│   │   ├── next.config.ts
│   │   ├── package.json
│   │   ├── postcss.config.js
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   └── tsconfig.tsbuildinfo
│   └── skills-marketplace/
│       ├── app/
│       ├── db/
│       ├── lib/
│       ├── public/
│       ├── scripts/
│       ├── tests/
│       ├── types/
│       ├── .env.example
│       ├── next-env.d.ts
│       ├── next.config.ts
│       ├── package.json
│       ├── postcss.config.js
│       ├── tailwind.config.ts
│       ├── tsconfig.json
│       ├── tsconfig.tsbuildinfo
│       └── vercel.json
├── packages/
│   ├── config/
│   │   ├── package.json
│   │   ├── postcss.cjs
│   │   ├── postcss.js
│   │   ├── tailwind.base.ts
│   │   └── tsconfig.next.json
│   ├── contracts/
│   │   ├── artifacts/
│   │   ├── cache/
│   │   ├── contracts/
│   │   ├── ignition/
│   │   ├── scripts/
│   │   ├── test/
│   │   ├── .env.example
│   │   ├── hardhat.config.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── data/
│   │   ├── src/
│   │   └── package.json
│   ├── types/
│   │   ├── src/
│   │   └── package.json
│   ├── ui/
│   │   ├── src/
│   │   └── package.json
│   └── web3/
│       ├── src/
│       └── package.json
├── .clinerules
├── .env.example
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
├── DEPLOY_FROM_GITHUB.md
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
└── README.md
```

## Detected Languages
- TypeScript: 61
- TypeScript React: 26
- JSON: 21
- Markdown: 6
- JavaScript: 5
- CSS: 3
- YAML: 2
- SQL: 1

## Detected Frameworks
- Next.js

## Package Scripts
- apps/agents-web#build: next build
- apps/agents-web#dev: next dev -p 3002
- apps/agents-web#start: next start -p 3002
- apps/agents-web#typecheck: tsc --noEmit
- apps/openalley-web#build: next build
- apps/openalley-web#dev: next dev -p 3000
- apps/openalley-web#start: next start -p 3000
- apps/openalley-web#typecheck: tsc --noEmit
- apps/skills-marketplace#build: next build
- apps/skills-marketplace#db:migrate: tsx scripts/migrate.ts
- apps/skills-marketplace#dev: next dev -p 8356
- apps/skills-marketplace#start: next start -p 8356
- apps/skills-marketplace#test:helpers: tsx --test tests/helpers/**/*.test.ts
- apps/skills-marketplace#typecheck: tsc --noEmit
- packages/contracts#build: hardhat build
- packages/contracts#deploy:base-sepolia: hardhat run scripts/deploy-marketplace.ts --build-profile production --network baseSepolia
- packages/contracts#test: hardhat test
- packages/contracts#verify:base-sepolia: hardhat verify --network baseSepolia
- root#build: pnpm --filter @openalley/openalley-web build && pnpm --filter @openalley/skills-marketplace build && pnpm --filter @openalley/agents-web build
- root#contracts:build: pnpm --filter @openalley/contracts build
- root#contracts:deploy:base-sepolia: pnpm --filter @openalley/contracts deploy:base-sepolia
- root#contracts:test: pnpm --filter @openalley/contracts test
- root#dev:agents: pnpm --filter @openalley/agents-web dev
- root#dev:openalley: pnpm --filter @openalley/openalley-web dev
- root#dev:skills: pnpm --filter @openalley/skills-marketplace dev
- root#test:helpers: pnpm --filter @openalley/skills-marketplace test:helpers
- root#typecheck: pnpm --filter @openalley/openalley-web typecheck && pnpm --filter @openalley/skills-marketplace typecheck && pnpm --filter @openalley/agents-web typecheck

## Important Config Files
- apps/agents-web/next.config.ts
- apps/agents-web/postcss.config.js
- apps/agents-web/tailwind.config.ts
- apps/openalley-web/next.config.ts
- apps/openalley-web/postcss.config.js
- apps/openalley-web/tailwind.config.ts
- apps/skills-marketplace/next.config.ts
- apps/skills-marketplace/postcss.config.js
- apps/skills-marketplace/tailwind.config.ts
- package.json
- packages/contracts/hardhat.config.ts

## Test Commands
- apps/skills-marketplace#test:helpers: tsx --test tests/helpers/**/*.test.ts
- packages/contracts#test: hardhat test
- root#contracts:test: pnpm --filter @openalley/contracts test
- root#test:helpers: pnpm --filter @openalley/skills-marketplace test:helpers

## Build Commands
- apps/agents-web#build: next build
- apps/openalley-web#build: next build
- apps/skills-marketplace#build: next build
- packages/contracts#build: hardhat build
- root#build: pnpm --filter @openalley/openalley-web build && pnpm --filter @openalley/skills-marketplace build && pnpm --filter @openalley/agents-web build
- root#contracts:build: pnpm --filter @openalley/contracts build

## Entrypoints
- none detected
