import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, http } from "viem";
import { baseSepolia, base } from "viem/chains";
import { getServerEnv } from "@/lib/env";
import { getSessionWalletFromRequest } from "@/lib/session";
import { agentSkillMarketplaceAbi } from "@openalley/web3/marketplace-contract";

export const runtime = "nodejs";

async function isRegisteredPublisher(walletAddress: string): Promise<boolean> {
  const env = getServerEnv();
  const marketplaceAddress = env.NEXT_PUBLIC_MARKETPLACE_ADDRESS as `0x${string}`;
  const chain =
    process.env.NEXT_PUBLIC_DEFAULT_CHAIN === "base" ? base : baseSepolia;

  const client = createPublicClient({
    chain,
    transport: http(env.BASE_SEPOLIA_RPC_URL)
  });

  const publishedSkills = await client.readContract({
    address: marketplaceAddress,
    abi: agentSkillMarketplaceAbi,
    functionName: "getPublishedSkills",
    args: [walletAddress as `0x${string}`]
  });

  return (publishedSkills as readonly bigint[]).length > 0;
}

async function pinFileToPinata(file: File, name: string, token: string) {
  const body = new FormData();
  body.append("file", file, name);
  body.append("pinataMetadata", JSON.stringify({ name }));

  const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body
  });

  if (!response.ok) {
    throw new Error(`Pinata package upload failed: ${response.status}`);
  }

  const result = (await response.json()) as { IpfsHash: string };
  return result.IpfsHash;
}

async function pinJsonToPinata(value: unknown, name: string, token: string) {
  const response = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      pinataMetadata: { name },
      pinataContent: value
    })
  });

  if (!response.ok) {
    throw new Error(`Pinata metadata upload failed: ${response.status}`);
  }

  const result = (await response.json()) as { IpfsHash: string };
  return result.IpfsHash;
}

export async function POST(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const hasPublished = await isRegisteredPublisher(walletAddress);
    if (!hasPublished) {
      return NextResponse.json(
        { error: "Only registered publishers may upload to IPFS. Publish at least one skill on-chain first." },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const metadataRaw = formData.get("metadata");

    if (typeof metadataRaw !== "string") {
      return NextResponse.json({ error: "metadata JSON is required." }, { status: 400 });
    }

    const parsed = JSON.parse(metadataRaw) as Record<string, unknown>;
    const name = typeof parsed.name === "string" ? parsed.name : "agent-skill";
    const packageFile = formData.get("packageFile");
    const token = getServerEnv().PINATA_JWT;

    if (packageFile instanceof File && packageFile.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "packageFile exceeds 10MB limit." }, { status: 400 });
    }

    let packageCid = typeof parsed.packageCid === "string" ? parsed.packageCid : "";

    if (!packageCid && packageFile instanceof File && packageFile.size > 0) {
      packageCid = await pinFileToPinata(packageFile, packageFile.name || `${name}-package`, token);
    }

    if (!packageCid) {
      return NextResponse.json({ error: "Provide a package CID or upload a package file." }, { status: 400 });
    }

    const metadataWithPackage = {
      ...parsed,
      packageCid,
      schema: "openalley.agent-skill.v1"
    };
    const metadataCid = await pinJsonToPinata(metadataWithPackage, `${name}-metadata.json`, token);

    return NextResponse.json({
      metadataCid,
      packageCid,
      metadataUrl: `ipfs://${metadataCid}`,
      packageUrl: `ipfs://${packageCid}`,
      mode: "pinata"
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to upload metadata to IPFS." },
      { status: 500 }
    );
  }
}
