import type { Address } from "@openalley/types/marketplace";

export const agentSkillMarketplaceAbi = [
  {
    type: "function",
    name: "publishSkill",
    stateMutability: "nonpayable",
    inputs: [
      { name: "price", type: "uint256" },
      { name: "metadataCid", type: "string" },
      { name: "packageCid", type: "string" },
      { name: "category", type: "string" }
    ],
    outputs: [{ name: "skillId", type: "uint256" }]
  },
  {
    type: "function",
    name: "buyLicense",
    stateMutability: "payable",
    inputs: [{ name: "skillId", type: "uint256" }],
    outputs: []
  },
  {
    type: "function",
    name: "hasLicense",
    stateMutability: "view",
    inputs: [
      { name: "skillId", type: "uint256" },
      { name: "buyer", type: "address" }
    ],
    outputs: [{ type: "bool" }]
  },
  {
    type: "function",
    name: "getPublishedSkills",
    stateMutability: "view",
    inputs: [{ name: "publisher", type: "address" }],
    outputs: [{ name: "", type: "uint256[]" }]
  },
  {
    type: "event",
    name: "SkillPublished",
    inputs: [
      { name: "skillId", type: "uint256", indexed: true },
      { name: "publisher", type: "address", indexed: true },
      { name: "price", type: "uint256", indexed: false },
      { name: "metadataCid", type: "string", indexed: false },
      { name: "category", type: "string", indexed: false }
    ]
  },
  {
    type: "event",
    name: "SkillLicensePurchased",
    inputs: [
      { name: "skillId", type: "uint256", indexed: true },
      { name: "buyer", type: "address", indexed: true },
      { name: "pricePaid", type: "uint256", indexed: false }
    ]
  }
] as const;

export function getMarketplaceAddress(): Address | undefined {
  const address = process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS;
  if (!address || !address.startsWith("0x")) return undefined;
  return address as Address;
}
