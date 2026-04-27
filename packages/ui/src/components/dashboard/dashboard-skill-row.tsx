import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { LicenseRecord, MarketplaceSkill } from "@openalley/types/marketplace";
import { SkillIcon } from "@openalley/ui/components/marketplace/skill-icon";
import { formatAddress, formatCid, ipfsUrl } from "@openalley/web3/utils";

export function DashboardSkillRow({
  skill,
  license,
  mode
}: {
  skill: MarketplaceSkill;
  license?: LicenseRecord;
  mode: "buyer" | "developer";
}) {
  return (
    <article className="grid gap-4 rounded-lg border border-line bg-white p-5 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
      <div className="flex gap-4">
        <SkillIcon iconKey={skill.iconKey} className="shrink-0" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-ink">{skill.name}</h3>
            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">{skill.version}</span>
          </div>
          <p className="mt-1 text-sm leading-6 text-slate-600">{skill.summary}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
            <span>{mode === "buyer" ? "Licensed" : "Published"} on {skill.chain}</span>
            <span>Package {formatCid(skill.packageCid)}</span>
            {license && <span>Receipt {formatAddress(license.txHash)}</span>}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        <a
          href={ipfsUrl(skill.packageCid)}
          target="_blank"
          rel="noreferrer"
          className="focus-ring inline-flex h-10 items-center gap-2 rounded-md border border-line bg-paper px-3 text-sm font-semibold text-ink hover:border-moss/40"
        >
          Package
          <ExternalLink className="h-4 w-4" />
        </a>
        <Link
          href={`/skill/${skill.slug}`}
          className="focus-ring inline-flex h-10 items-center gap-2 rounded-md bg-moss px-3 text-sm font-semibold text-white hover:bg-ink"
        >
          Detail
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
