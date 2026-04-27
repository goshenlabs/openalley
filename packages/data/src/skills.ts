import type { LicenseRecord, MarketplaceSkill } from "@openalley/types/marketplace";

export const marketplaceSkills: MarketplaceSkill[] = [
  {
    onchainId: 1n,
    name: "Gmail Inbox Summarizer",
    slug: "gmail-inbox-summarizer",
    summary: "Summarizes inbox activity, flags urgent threads, and produces agent-ready action items.",
    description:
      "A safe mailbox skill for executive and operations agents. It reads selected Gmail labels, groups important threads by sender and urgency, and outputs a structured digest with permission notes for every action.",
    version: "v1.2.0",
    category: "Productivity",
    priceEth: "0.030",
    publisherName: "OpenAlley Labs",
    publisherAddress: "0x74F3C0b4D2D0b7117aaB508C7Cc1B0c54A24b2F9",
    metadataCid: "bafybeigmailmanifestv120skillmetadata",
    packageCid: "bafybeigmailpackagev120agentbundle",
    runtimeType: "hosted",
    integrationRequirements: [
      {
        key: "gmail",
        label: "Google Gmail",
        required: true,
        description: "Required for hosted execution against your live inbox."
      }
    ],
    agentCompatibility: ["OpenAI Agents SDK", "LangChain", "CrewAI"],
    requiredPermissions: [
      {
        name: "Read Gmail messages",
        requirement: "Required",
        scope: "gmail.readonly",
        reason: "Needed to summarize recent inbox threads."
      },
      {
        name: "List labels",
        requirement: "Optional",
        scope: "gmail.labels.readonly",
        reason: "Improves category detection without modifying labels."
      },
      {
        name: "Access sender profile",
        requirement: "Optional",
        scope: "people.readonly",
        reason: "Adds sender role context to summaries."
      }
    ],
    toolsUsed: ["Gmail API", "People API", "OpenAI function calling"],
    riskLevel: "Medium",
    installInstructions:
      "Install the package CID in your agent runtime, grant read-only Gmail scopes, then bind the summarizer tool to the inbox_digest trigger.",
    license: "Single-agent commercial license",
    active: true,
    chain: "Base Sepolia",
    installs: 120,
    iconKey: "mail",
    featured: true,
    updatedAt: "2026-04-20"
  },
  {
    onchainId: 2n,
    name: "Smart Contract Auditor",
    slug: "smart-contract-auditor",
    summary: "Analyzes Solidity contracts for common vulnerabilities, risky patterns, and missing tests.",
    description:
      "A security review skill that parses Solidity repositories, highlights severity-ranked findings, and exports audit notes with reproducible references for senior reviewer signoff.",
    version: "v1.1.0",
    category: "Security",
    priceEth: "0.080",
    publisherName: "AuditMesh",
    publisherAddress: "0x1c40e750a3bB0f4F5f04994d690a5Bf3f97f8a9F",
    metadataCid: "bafybeiauditmanifestv110skillmetadata",
    packageCid: "bafybeiauditpackagev110agentbundle",
    runtimeType: "package",
    agentCompatibility: ["OpenAI Agents SDK", "AutoGen", "Foundry scripts"],
    requiredPermissions: [
      {
        name: "Read repository files",
        requirement: "Required",
        scope: "repo.contents.read",
        reason: "Needed to analyze Solidity source and tests."
      },
      {
        name: "Run local static checks",
        requirement: "Optional",
        scope: "sandbox.exec.readonly",
        reason: "Improves evidence quality without writing files."
      }
    ],
    toolsUsed: ["Solidity AST parser", "Slither adapter", "Foundry coverage"],
    riskLevel: "High",
    installInstructions:
      "Install into a sandboxed code-review agent, mount the repository read-only, and require human approval before any suggested patch is applied.",
    license: "Per-seat audit workflow license",
    active: true,
    chain: "Base Sepolia",
    installs: 98,
    iconKey: "shield",
    featured: true,
    updatedAt: "2026-04-18"
  },
  {
    onchainId: 3n,
    name: "Sales Lead Research Agent",
    slug: "sales-lead-research-agent",
    summary: "Finds, enriches, and scores account leads from public and approved CRM data sources.",
    description:
      "A go-to-market research skill that gathers company signals, normalizes firmographics, and returns a scored lead dossier with citations and CRM-ready fields.",
    version: "v1.0.3",
    category: "Research",
    priceEth: "0.045",
    publisherName: "Northstar GTM",
    publisherAddress: "0x85b9dE90e7E8a1F9CeA81665526D9250C4B85DfA",
    metadataCid: "bafybeileadmanifestv103skillmetadata",
    packageCid: "bafybeileadpackagev103agentbundle",
    runtimeType: "hybrid",
    agentCompatibility: ["OpenAI Agents SDK", "LangGraph", "Zapier Agents"],
    requiredPermissions: [
      {
        name: "Read CRM account data",
        requirement: "Optional",
        scope: "crm.accounts.read",
        reason: "Combines existing accounts with external signals."
      },
      {
        name: "Search public web",
        requirement: "Required",
        scope: "web.search",
        reason: "Needed to source company and buyer signals."
      }
    ],
    toolsUsed: ["Search API", "Clearbit-compatible enrichment", "HubSpot API"],
    riskLevel: "Low",
    installInstructions:
      "Connect approved CRM read scopes, set lead scoring thresholds, and route generated dossiers to a review queue before outreach.",
    license: "Team workspace license",
    active: true,
    chain: "Base Sepolia",
    installs: 86,
    iconKey: "search",
    updatedAt: "2026-04-15"
  },
  {
    onchainId: 4n,
    name: "Crypto Portfolio Monitor",
    slug: "crypto-portfolio-monitor",
    summary: "Monitors token balances, DeFi positions, alerts, and portfolio performance for agent briefings.",
    description:
      "A portfolio intelligence skill for treasury and personal finance agents. It reads public wallet positions, detects abnormal movement, and emits structured alerts without custody.",
    version: "v1.0.2",
    category: "Finance",
    priceEth: "0.025",
    publisherName: "BaseSignal",
    publisherAddress: "0x4613324F8EaFDa71EAC8f93859134dEA95cBb882",
    metadataCid: "bafybeicryptomanifestv102skillmetadata",
    packageCid: "bafybeicryptopackagev102agentbundle",
    runtimeType: "hybrid",
    agentCompatibility: ["OpenAI Agents SDK", "Eliza", "LangChain"],
    requiredPermissions: [
      {
        name: "Read wallet addresses",
        requirement: "Required",
        scope: "wallet.public.read",
        reason: "Needed to resolve balances and transactions."
      },
      {
        name: "Subscribe to price feeds",
        requirement: "Optional",
        scope: "marketdata.read",
        reason: "Enables real-time threshold alerts."
      }
    ],
    toolsUsed: ["Base RPC", "CoinGecko-compatible prices", "Dune API"],
    riskLevel: "Medium",
    installInstructions:
      "Provide public wallet addresses only, choose alert thresholds, and keep execution disabled unless paired with a separate trading policy engine.",
    license: "Single-agent monitoring license",
    active: true,
    chain: "Base Sepolia",
    installs: 74,
    iconKey: "chart",
    updatedAt: "2026-04-12"
  },
  {
    onchainId: 5n,
    name: "Calendar Scheduling Assistant",
    slug: "calendar-scheduling-assistant",
    summary: "Finds available slots, drafts meeting invites, and respects user-defined scheduling policies.",
    description:
      "A scheduling skill that reads availability, proposes meeting windows, and drafts calendar events while requiring approval before sending invites.",
    version: "v0.9.8",
    category: "Scheduling",
    priceEth: "0.020",
    publisherName: "FlowOps Studio",
    publisherAddress: "0x915A425908f371bCf153C28Ef972Ae33Ab6BF628",
    metadataCid: "bafybeicalendarmanifestv098skillmetadata",
    packageCid: "bafybeicalendarpackagev098agentbundle",
    runtimeType: "hosted",
    agentCompatibility: ["OpenAI Agents SDK", "LangChain", "Make"],
    requiredPermissions: [
      {
        name: "Read calendar events",
        requirement: "Required",
        scope: "calendar.readonly",
        reason: "Needed to identify available time windows."
      },
      {
        name: "Create draft events",
        requirement: "Optional",
        scope: "calendar.events.draft",
        reason: "Creates human-approved meeting drafts."
      }
    ],
    toolsUsed: ["Google Calendar API", "Microsoft Graph Calendar"],
    riskLevel: "Medium",
    installInstructions:
      "Grant calendar read scopes, set working hours and attendee policies, then require explicit approval for all invite creation.",
    license: "Personal productivity license",
    active: true,
    chain: "Base Sepolia",
    installs: 61,
    iconKey: "calendar",
    updatedAt: "2026-04-10"
  },
  {
    onchainId: 6n,
    name: "Customer Support Reply Generator",
    slug: "customer-support-reply-generator",
    summary: "Drafts policy-aware replies from ticket history, knowledge base articles, and tone rules.",
    description:
      "A support skill that reads approved ticket context and knowledge base snippets, then drafts replies with citation chips and escalation flags.",
    version: "v1.0.0",
    category: "Support",
    priceEth: "0.035",
    publisherName: "Helpcraft AI",
    publisherAddress: "0xbB31236f9318C96E4D21b0eB05482d4efEa20C10",
    metadataCid: "bafybeisupportmanifestv100skillmetadata",
    packageCid: "bafybeisupportpackagev100agentbundle",
    runtimeType: "package",
    agentCompatibility: ["OpenAI Agents SDK", "Zendesk AI Agents", "Intercom Fin"],
    requiredPermissions: [
      {
        name: "Read support tickets",
        requirement: "Required",
        scope: "tickets.read",
        reason: "Needed to understand customer context."
      },
      {
        name: "Read knowledge base",
        requirement: "Required",
        scope: "kb.read",
        reason: "Grounds replies in approved support material."
      },
      {
        name: "Create draft replies",
        requirement: "Optional",
        scope: "tickets.reply.draft",
        reason: "Writes drafts that an operator can approve."
      }
    ],
    toolsUsed: ["Zendesk API", "Intercom API", "Vector search"],
    riskLevel: "Medium",
    installInstructions:
      "Connect read-only ticket and KB scopes, map escalation labels, and keep outbound replies in draft mode until quality checks pass.",
    license: "Support team license",
    active: true,
    chain: "Base Sepolia",
    installs: 54,
    iconKey: "message",
    updatedAt: "2026-04-08"
  }
];

export const userLicenses: LicenseRecord[] = [
  {
    id: "license-1",
    skillSlug: "gmail-inbox-summarizer",
    buyerAddress: "0x8d2a1C5efE51d94899DeF5A552e1A2a15B541dF3",
    purchasedAt: "2026-04-21T14:42:00.000Z",
    txHash: "0x7aC3b29EfF01a98238C5Ba982dF21A8436fa2f19",
    priceEth: "0.030"
  },
  {
    id: "license-2",
    skillSlug: "crypto-portfolio-monitor",
    buyerAddress: "0x8d2a1C5efE51d94899DeF5A552e1A2a15B541dF3",
    purchasedAt: "2026-04-22T09:10:00.000Z",
    txHash: "0xeF846B7B8fBFb80BA1fC908b3F85Cd3921d2Bd49",
    priceEth: "0.025"
  }
];

export function getSkillBySlug(slug: string) {
  return marketplaceSkills.find((skill) => skill.slug === slug);
}

export function getFeaturedSkills() {
  return marketplaceSkills.filter((skill) => skill.featured);
}
