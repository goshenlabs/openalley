export type AppChain = {
  id: number;
  hexId: `0x${string}`;
  name: string;
  currency: string;
  rpcUrls: string[];
  explorerUrl: string;
};

export const baseSepolia: AppChain = {
  id: 84532,
  hexId: "0x14a34",
  name: "Base Sepolia",
  currency: "ETH",
  rpcUrls: ["https://sepolia.base.org"],
  explorerUrl: "https://sepolia.basescan.org"
};

export const baseMainnet: AppChain = {
  id: 8453,
  hexId: "0x2105",
  name: "Base",
  currency: "ETH",
  rpcUrls: ["https://mainnet.base.org"],
  explorerUrl: "https://basescan.org"
};

export function getDefaultChain() {
  return process.env.NEXT_PUBLIC_DEFAULT_CHAIN === "base" ? baseMainnet : baseSepolia;
}
