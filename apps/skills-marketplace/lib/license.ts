import { createPublicClient, http } from "viem";
import { baseSepolia } from "viem/chains";
import type { Address } from "@openalley/types/marketplace";
import { agentSkillMarketplaceAbi } from "@openalley/web3/marketplace-contract";
import { getServerEnv } from "./env";

export async function checkWalletLicense(skillId: bigint, walletAddress: Address) {
  const env = getServerEnv();
  const client = createPublicClient({
    chain: baseSepolia,
    transport: http(env.BASE_SEPOLIA_RPC_URL)
  });

  const hasLicense = await client.readContract({
    address: env.NEXT_PUBLIC_MARKETPLACE_ADDRESS as Address,
    abi: agentSkillMarketplaceAbi,
    functionName: "hasLicense",
    args: [skillId, walletAddress]
  });

  return Boolean(hasLicense);
}
