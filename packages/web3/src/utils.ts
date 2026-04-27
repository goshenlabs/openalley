import type { RiskLevel } from "@openalley/types/marketplace";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatAddress(address?: string, lead = 6, tail = 4) {
  if (!address) return "Not connected";
  return `${address.slice(0, lead)}...${address.slice(-tail)}`;
}

export function formatCid(cid: string, lead = 10, tail = 6) {
  if (!cid) return "No CID";
  if (cid.length <= lead + tail + 3) return cid;
  return `${cid.slice(0, lead)}...${cid.slice(-tail)}`;
}

export function ipfsUrl(cid: string) {
  const gateway = process.env.NEXT_PUBLIC_IPFS_GATEWAY ?? "https://ipfs.io/ipfs/";
  return `${gateway.replace(/\/?$/, "/")}${cid}`;
}

export function riskTone(risk: RiskLevel) {
  switch (risk) {
    case "Low":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "Medium":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "High":
      return "bg-rose-50 text-rose-700 ring-rose-200";
    case "Critical":
      return "bg-red-950 text-red-50 ring-red-900";
    default:
      return "bg-slate-50 text-slate-700 ring-slate-200";
  }
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
