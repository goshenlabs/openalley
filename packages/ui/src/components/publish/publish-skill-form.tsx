"use client";

import { CheckCircle2, CloudUpload, ExternalLink, Send, ShieldAlert } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import type { IpfsUploadResult, PermissionRequirement, PublishSkillInput, RiskLevel, SkillCategory, SkillPermission } from "@openalley/types/marketplace";
import { publishSkillOnchain } from "@openalley/web3/web3-client";
import { getMarketplaceAddress } from "@openalley/web3/marketplace-contract";
import { ipfsUrl, slugify } from "@openalley/web3/utils";

const categories: SkillCategory[] = ["Productivity", "Research", "Security", "Support", "Scheduling", "Finance"];
const risks: RiskLevel[] = ["Low", "Medium", "High", "Critical"];

const initialState = {
  name: "Customer Support Reply Generator",
  summary: "Drafts policy-aware replies from ticket history, knowledge base articles, and tone rules.",
  description:
    "Reads approved ticket context and knowledge base snippets, then drafts replies with citations and escalation flags.",
  version: "v1.0.0",
  category: "Support" as SkillCategory,
  priceEth: "0.035",
  publisherName: "Helpcraft AI",
  compatibility: "OpenAI Agents SDK, LangChain, Zendesk AI Agents",
  toolsUsed: "Zendesk API, Intercom API, Vector search",
  riskLevel: "Medium" as RiskLevel,
  permissions:
    "Read support tickets | tickets.read | Required | Needed to understand customer context.\nRead knowledge base | kb.read | Required | Grounds replies in approved support material.\nCreate draft replies | tickets.reply.draft | Optional | Writes drafts that an operator can approve.",
  installInstructions:
    "Connect read-only ticket and KB scopes, map escalation labels, and keep outbound replies in draft mode until quality checks pass.",
  packageCid: ""
};

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parsePermissions(value: string): SkillPermission[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name = "Permission", scope = "custom.scope", requirement = "Required", reason = "Required by this skill."] =
        line.split("|").map((part) => part.trim());

      return {
        name,
        scope,
        requirement: requirement === "Optional" ? "Optional" : ("Required" as PermissionRequirement),
        reason
      };
    });
}

export function PublishSkillForm() {
  const [form, setForm] = useState(initialState);
  const [packageFile, setPackageFile] = useState<File>();
  const [uploadResult, setUploadResult] = useState<IpfsUploadResult>();
  const [txHash, setTxHash] = useState<string>();
  const [error, setError] = useState<string>();
  const [isUploading, setIsUploading] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const contractAddress = getMarketplaceAddress();

  const metadata = useMemo<PublishSkillInput>(() => {
    return {
      name: form.name,
      summary: form.summary,
      description: form.description,
      version: form.version,
      category: form.category,
      priceEth: form.priceEth,
      publisherName: form.publisherName,
      agentCompatibility: splitList(form.compatibility),
      toolsUsed: splitList(form.toolsUsed),
      requiredPermissions: parsePermissions(form.permissions),
      riskLevel: form.riskLevel,
      installInstructions: form.installInstructions,
      packageCid: form.packageCid || undefined
    };
  }, [form]);

  function update<K extends keyof typeof initialState>(key: K, value: (typeof initialState)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function uploadToIpfs(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsUploading(true);
    setError(undefined);
    setUploadResult(undefined);
    setTxHash(undefined);

    try {
      const body = new FormData();
      body.append(
        "metadata",
        JSON.stringify({
          ...metadata,
          slug: slugify(metadata.name)
        })
      );

      if (packageFile) {
        body.append("packageFile", packageFile);
      }

      const response = await fetch("/api/ipfs", {
        method: "POST",
        body
      });

      const result = (await response.json()) as IpfsUploadResult | { error: string };

      if (!response.ok || "error" in result) {
        throw new Error("error" in result ? result.error : "IPFS upload failed.");
      }

      setUploadResult(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "IPFS upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  async function publishOnchain() {
    if (!uploadResult) return;

    setIsPublishing(true);
    setError(undefined);

    try {
      const hash = await publishSkillOnchain({
        priceEth: form.priceEth,
        metadataCid: uploadResult.metadataCid,
        packageCid: uploadResult.packageCid,
        category: form.category
      });
      setTxHash(hash);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Onchain publish failed.");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <form onSubmit={uploadToIpfs} className="grid gap-6 lg:grid-cols-[1fr_24rem]">
      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="md:col-span-2">
            <span className="text-sm font-semibold text-ink">Skill name</span>
            <input
              required
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3"
            />
          </label>
          <label>
            <span className="text-sm font-semibold text-ink">Category</span>
            <select
              value={form.category}
              onChange={(event) => update("category", event.target.value as SkillCategory)}
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line bg-white px-3"
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="text-sm font-semibold text-ink">Version</span>
            <input
              required
              value={form.version}
              onChange={(event) => update("version", event.target.value)}
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3"
            />
          </label>
          <label>
            <span className="text-sm font-semibold text-ink">Price in ETH</span>
            <input
              required
              inputMode="decimal"
              value={form.priceEth}
              onChange={(event) => update("priceEth", event.target.value)}
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3"
            />
          </label>
          <label>
            <span className="text-sm font-semibold text-ink">Risk level</span>
            <select
              value={form.riskLevel}
              onChange={(event) => update("riskLevel", event.target.value as RiskLevel)}
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line bg-white px-3"
            >
              {risks.map((risk) => (
                <option key={risk}>{risk}</option>
              ))}
            </select>
          </label>
          <label className="md:col-span-2">
            <span className="text-sm font-semibold text-ink">Summary</span>
            <input
              required
              value={form.summary}
              onChange={(event) => update("summary", event.target.value)}
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3"
            />
          </label>
          <label className="md:col-span-2">
            <span className="text-sm font-semibold text-ink">Description</span>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              className="focus-ring mt-2 w-full rounded-md border border-line px-3 py-3"
            />
          </label>
          <label className="md:col-span-2">
            <span className="text-sm font-semibold text-ink">Agent compatibility</span>
            <input
              required
              value={form.compatibility}
              onChange={(event) => update("compatibility", event.target.value)}
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3"
            />
          </label>
          <label className="md:col-span-2">
            <span className="text-sm font-semibold text-ink">Tools and APIs used</span>
            <input
              required
              value={form.toolsUsed}
              onChange={(event) => update("toolsUsed", event.target.value)}
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3"
            />
          </label>
          <label className="md:col-span-2">
            <span className="text-sm font-semibold text-ink">Required permissions</span>
            <textarea
              required
              rows={5}
              value={form.permissions}
              onChange={(event) => update("permissions", event.target.value)}
              className="focus-ring mt-2 w-full rounded-md border border-line px-3 py-3"
            />
          </label>
          <label className="md:col-span-2">
            <span className="text-sm font-semibold text-ink">Install instructions</span>
            <textarea
              required
              rows={4}
              value={form.installInstructions}
              onChange={(event) => update("installInstructions", event.target.value)}
              className="focus-ring mt-2 w-full rounded-md border border-line px-3 py-3"
            />
          </label>
          <label>
            <span className="text-sm font-semibold text-ink">Package CID</span>
            <input
              value={form.packageCid}
              onChange={(event) => update("packageCid", event.target.value)}
              placeholder="Optional if uploading package file"
              className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3"
            />
          </label>
          <label>
            <span className="text-sm font-semibold text-ink">Package file</span>
            <input
              type="file"
              onChange={(event) => setPackageFile(event.target.files?.[0])}
              className="focus-ring mt-2 block h-11 w-full rounded-md border border-line bg-white text-sm file:mr-4 file:h-full file:border-0 file:bg-mint file:px-4 file:font-semibold file:text-moss"
            />
          </label>
        </div>
      </section>
      <aside className="space-y-5">
        <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <h2 className="text-xl font-semibold text-ink">Publish safely</h2>
          <div className="mt-4 space-y-4 text-sm leading-6 text-slate-600">
            <div className="flex gap-3">
              <ShieldAlert className="mt-1 h-4 w-4 shrink-0 text-amber-600" />
              <span>Permission scopes, tools, risk level, version, and install policy are pinned into metadata before licensing.</span>
            </div>
            <div className="rounded-md bg-frost p-3 text-slate-700">
              Contract: {contractAddress ? contractAddress : "not configured"}
            </div>
          </div>
          <button
            type="submit"
            disabled={isUploading}
            className="focus-ring mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-moss px-4 font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <CloudUpload className="h-4 w-4" />
            {isUploading ? "Uploading metadata" : "Upload to IPFS"}
          </button>
          {uploadResult && (
            <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Metadata ready
              </div>
              <a
                href={uploadResult.metadataUrl}
                target="_blank"
                rel="noreferrer"
                className="focus-ring mt-2 inline-flex items-center gap-1 rounded-md font-medium text-moss"
              >
                {uploadResult.metadataCid}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
          <button
            type="button"
            onClick={publishOnchain}
            disabled={!uploadResult || !contractAddress || isPublishing}
            className="focus-ring mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md border border-moss bg-white px-4 font-semibold text-moss transition hover:bg-mint disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
          >
            <Send className="h-4 w-4" />
            {isPublishing ? "Confirm in wallet" : "Publish onchain"}
          </button>
          {error && <p className="mt-3 text-sm leading-6 text-rose-700">{error}</p>}
          {txHash && <p className="mt-3 text-sm font-semibold text-moss">Transaction submitted: {txHash}</p>}
        </section>
      </aside>
    </form>
  );
}
