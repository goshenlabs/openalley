# Memory

- Update after meaningful project changes.
- Keep concise, reusable context for future tasks.

## Manual Project Context

- 2026-04-27: Scaffolded OpenAlley Skill Market MVP as a Next.js App Router + TypeScript + Tailwind dapp with Solidity/Hardhat contract tooling.
- Core app routes: `/`, `/marketplace`, `/skill/[slug]`, `/publish`, `/dashboard`, `/developer`.
- Contract: `contracts/AgentSkillMarketplace.sol` stores publisher, price, metadata CID, package CID, category, active status, and wallet license receipts.
- IPFS flow: `app/api/ipfs/route.ts` pins through Pinata when `PINATA_JWT` is set and otherwise returns deterministic local preview CIDs for development.
- Base chain support: client wallet helpers target Base Sepolia by default and can switch to Base with `NEXT_PUBLIC_DEFAULT_CHAIN=base`.

<!-- awesome-context-engine:scan:start -->
## Auto-Scanned Repository Context

- Repository: openalley.
- Repository size snapshot: 5 files across 2 directories.
- Primary languages: Markdown.
- Largest directories: .clinerules (1 files), .continue (1 files), .github (1 files), AGENTS.md (1 files), CLAUDE.md (1 files).
- Regenerate this baseline with `awesome-context-engine scan` after major architecture changes.
<!-- awesome-context-engine:scan:end -->
