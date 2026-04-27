"use client";

import { custom, createWalletClient, parseEther } from "viem";
import { base, baseSepolia } from "viem/chains";
import { baseMainnet, baseSepolia as baseSepoliaInfo, getDefaultChain } from "./chains";
import { agentSkillMarketplaceAbi, getMarketplaceAddress } from "./marketplace-contract";
import type { Address } from "@openalley/types/marketplace";

type PublishOnchainInput = {
  priceEth: string;
  metadataCid: string;
  packageCid: string;
  category: string;
};

type BuyLicenseInput = {
  skillId: bigint;
  priceEth: string;
};

function getProvider() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No injected wallet found. Install MetaMask, Coinbase Wallet, or another EIP-1193 wallet.");
  }

  return window.ethereum;
}

export async function requestWalletAccount() {
  const provider = getProvider();
  const accounts = await provider.request<Address[]>({ method: "eth_requestAccounts" });

  if (!accounts[0]) {
    throw new Error("Wallet did not return an account.");
  }

  return accounts[0];
}

export async function ensureDefaultChain() {
  const provider = getProvider();
  const chain = getDefaultChain();

  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: chain.hexId }]
    });
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? Number(error.code) : undefined;

    if (code !== 4902) {
      throw error;
    }

    await provider.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: chain.hexId,
          chainName: chain.name,
          nativeCurrency: {
            name: chain.currency,
            symbol: chain.currency,
            decimals: 18
          },
          rpcUrls: chain.rpcUrls,
          blockExplorerUrls: [chain.explorerUrl]
        }
      ]
    });
  }
}

function getWalletClient() {
  const chain = process.env.NEXT_PUBLIC_DEFAULT_CHAIN === "base" ? base : baseSepolia;

  return createWalletClient({
    chain,
    transport: custom(getProvider())
  });
}

export async function publishSkillOnchain(input: PublishOnchainInput) {
  const address = getMarketplaceAddress();
  if (!address) {
    throw new Error("NEXT_PUBLIC_MARKETPLACE_ADDRESS is not configured.");
  }

  await ensureDefaultChain();
  const account = await requestWalletAccount();
  const walletClient = getWalletClient();

  return walletClient.writeContract({
    account,
    address,
    abi: agentSkillMarketplaceAbi,
    functionName: "publishSkill",
    args: [parseEther(input.priceEth || "0"), input.metadataCid, input.packageCid, input.category]
  });
}

export async function buySkillLicense(input: BuyLicenseInput) {
  const address = getMarketplaceAddress();
  if (!address) {
    throw new Error("NEXT_PUBLIC_MARKETPLACE_ADDRESS is not configured.");
  }

  await ensureDefaultChain();
  const account = await requestWalletAccount();
  const walletClient = getWalletClient();

  return walletClient.writeContract({
    account,
    address,
    abi: agentSkillMarketplaceAbi,
    functionName: "buyLicense",
    args: [input.skillId],
    value: parseEther(input.priceEth || "0")
  });
}

export function activeExplorerTxUrl(hash: string) {
  const chain = getDefaultChain();
  return `${chain.explorerUrl}/tx/${hash}`;
}

export function activeChainLabel() {
  return getDefaultChain().id === baseMainnet.id ? baseMainnet.name : baseSepoliaInfo.name;
}
