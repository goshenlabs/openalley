"use client";

import { ChevronDown, CircleDot, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { activeChainLabel, ensureDefaultChain, requestWalletAccount } from "@openalley/web3/web3-client";
import { formatAddress } from "@openalley/web3/utils";

export function WalletButton() {
  const [account, setAccount] = useState<string>();
  const [chainId, setChainId] = useState<string>();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!window.ethereum) return;

    window.ethereum
      .request<string[]>({ method: "eth_accounts" })
      .then((accounts) => setAccount(accounts[0]))
      .catch(() => undefined);
    window.ethereum
      .request<string>({ method: "eth_chainId" })
      .then(setChainId)
      .catch(() => undefined);

    const handleAccountsChanged = (value: unknown) => {
      const accounts = Array.isArray(value) ? (value as string[]) : [];
      setAccount(accounts[0]);
    };

    const handleChainChanged = (value: unknown) => {
      if (typeof value === "string") setChainId(value);
    };

    window.ethereum.on?.("accountsChanged", handleAccountsChanged);
    window.ethereum.on?.("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener?.("accountsChanged", handleAccountsChanged);
      window.ethereum?.removeListener?.("chainChanged", handleChainChanged);
    };
  }, []);

  const chainLabel = useMemo(() => {
    if (!chainId) return activeChainLabel();
    if (chainId === "0x2105") return "Base";
    if (chainId === "0x14a34") return "Base Sepolia";
    return "Switch to Base";
  }, [chainId]);

  async function connect() {
    setIsConnecting(true);
    setError(undefined);

    try {
      await ensureDefaultChain();
      const address = await requestWalletAccount();
      setAccount(address);
      setChainId(await window.ethereum?.request<string>({ method: "eth_chainId" }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Wallet connection failed.");
    } finally {
      setIsConnecting(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={connect}
        className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:border-moss/40 hover:bg-frost"
      >
        {account ? <CircleDot className="h-4 w-4 text-blue-600" /> : <Wallet className="h-4 w-4 text-moss" />}
        <span className="hidden sm:inline">{account ? formatAddress(account) : isConnecting ? "Connecting" : "Connect wallet"}</span>
        <span className="sm:hidden">{account ? formatAddress(account, 4, 3) : "Connect"}</span>
        <span className="hidden rounded-full bg-mint px-2 py-1 text-xs text-moss md:inline">{chainLabel}</span>
        <ChevronDown className="h-4 w-4 text-slate-500" />
      </button>
      {error && (
        <div className="absolute right-0 z-20 mt-2 w-72 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800 shadow-soft">
          {error}
        </div>
      )}
    </div>
  );
}
