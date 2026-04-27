"use client";

import { CheckCircle2, ExternalLink, ShieldCheck, ShoppingCart } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import type { MarketplaceSkill } from "@openalley/types/marketplace";
import { getMarketplaceAddress } from "@openalley/web3/marketplace-contract";
import { activeExplorerTxUrl, buySkillLicense } from "@openalley/web3/web3-client";
import { formatCid, ipfsUrl } from "@openalley/web3/utils";

export function BuyLicensePanel({ skill }: { skill: MarketplaceSkill }) {
  const [txHash, setTxHash] = useState<string>();
  const [error, setError] = useState<string>();
  const [isBuying, setIsBuying] = useState(false);
  const contractAddress = getMarketplaceAddress();

  async function buy() {
    setIsBuying(true);
    setError(undefined);

    try {
      const hash = await buySkillLicense({
        skillId: skill.onchainId,
        priceEth: skill.priceEth
      });
      setTxHash(hash);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "License purchase failed.");
    } finally {
      setIsBuying(false);
    }
  }

  return (
    <aside className="rounded-lg border border-line bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm text-slate-500">License price</div>
          <div className="text-3xl font-semibold text-ink">{skill.priceEth} ETH</div>
        </div>
        <span className="rounded-full bg-mint px-3 py-1 text-sm font-semibold text-moss">{skill.chain}</span>
      </div>
      <button
        type="button"
        onClick={buy}
        disabled={isBuying || !contractAddress}
        className="focus-ring mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-moss px-4 font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        <ShoppingCart className="h-4 w-4" />
        {contractAddress ? (isBuying ? "Confirm in wallet" : "Buy license") : "Configure contract address"}
      </button>
      {!contractAddress && (
        <p className="mt-3 text-sm leading-6 text-amber-700">
          Deploy the contract and set NEXT_PUBLIC_MARKETPLACE_ADDRESS to enable live onchain purchases.
        </p>
      )}
      {error && <p className="mt-3 text-sm leading-6 text-rose-700">{error}</p>}
      {txHash && (
        <a
          href={activeExplorerTxUrl(txHash)}
          target="_blank"
          rel="noreferrer"
          className="focus-ring mt-3 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-moss hover:text-ink"
        >
          <CheckCircle2 className="h-4 w-4" />
          View transaction
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
      {skill.runtimeType !== "package" && (
        <Link
          href={`/workspace/${skill.slug}`}
          className="focus-ring mt-3 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-moss hover:text-ink"
        >
          Open hosted workspace
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      )}
      <div className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 text-moss" />
          <span>License receipt is recorded on Base and mapped to the connected wallet.</span>
        </div>
        <div>
          <div className="font-semibold text-ink">Metadata CID</div>
          <a
            href={ipfsUrl(skill.metadataCid)}
            target="_blank"
            rel="noreferrer"
            className="focus-ring mt-1 inline-flex items-center gap-1 rounded-md text-moss hover:text-ink"
          >
            {formatCid(skill.metadataCid)}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <div>
          <div className="font-semibold text-ink">Install terms</div>
          <p className="mt-1 leading-6 text-slate-600">{skill.license}</p>
        </div>
      </div>
    </aside>
  );
}
