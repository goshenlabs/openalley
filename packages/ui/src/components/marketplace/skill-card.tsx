import Link from "next/link";
import { ArrowRight, BadgeCheck } from "lucide-react";
import type { MarketplaceSkill } from "@openalley/types/marketplace";
import { SkillBadges, RiskBadge } from "@openalley/ui/components/marketplace/skill-badges";
import { SkillIcon } from "@openalley/ui/components/marketplace/skill-icon";
import { formatAddress } from "@openalley/web3/utils";

export function SkillCard({ skill, compact = false }: { skill: MarketplaceSkill; compact?: boolean }) {
  return (
    <article className="group flex h-full flex-col rounded-lg border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-moss/30 hover:shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <SkillIcon iconKey={skill.iconKey} />
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{skill.version}</span>
      </div>
      <div className="mt-4 flex-1">
        <Link href={`/skill/${skill.slug}`} className="focus-ring rounded-md">
          <h3 className="text-lg font-semibold leading-tight text-ink group-hover:text-moss">{skill.name}</h3>
        </Link>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{skill.summary}</p>
      </div>
      <div className="mt-4">
        <SkillBadges skill={skill} dense={compact} />
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm">
        <div>
          <div className="text-xs text-slate-500">Publisher</div>
          <div className="flex items-center gap-1 font-medium text-slate-700">
            {skill.publisherName}
            <BadgeCheck className="h-3.5 w-3.5 text-moss" />
          </div>
          {!compact && <div className="text-xs text-slate-500">{formatAddress(skill.publisherAddress)}</div>}
        </div>
        <div className="text-right">
          <div className="font-semibold text-ink">{skill.priceEth} ETH</div>
          <div className="text-xs text-slate-500">{skill.installs} installs</div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <RiskBadge risk={skill.riskLevel} />
        <Link
          href={`/skill/${skill.slug}`}
          className="focus-ring inline-flex items-center gap-1 rounded-md text-sm font-semibold text-moss transition hover:text-ink"
        >
          View
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
