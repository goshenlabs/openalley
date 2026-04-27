# Decisions

- Record important technical/product decisions and rationale.
- Include date and impact.

## Manual Decisions

- 2026-04-27: Built the MVP as a Next.js App Router dapp with code-native UI and shared typed skill metadata so demo pages can later be swapped to indexed contract reads.
- 2026-04-27: Used Hardhat 3 with viem and Base Sepolia defaults for contract deployment/testing to align the Solidity workspace with the web3 client.
- 2026-04-27: Added a Pinata-backed IPFS API route with a local preview-CID fallback so development does not require committed secrets.

<!-- awesome-context-engine:scan:start -->
## Auto-Scanned Decisions

- 2026-04-26: Adopted awesome-context-engine repository scanning to bootstrap context for existing repositories.
- 2026-04-26: Standardized onboarding flow so `init` performs a baseline scan and sync automatically for openalley.
<!-- awesome-context-engine:scan:end -->
