import { BadgeCheck } from "lucide-react";
import type { MarketplaceSkill } from "@openalley/types/marketplace";
import { SkillBadges, RiskBadge } from "@openalley/ui/components/marketplace/skill-badges";
import { SkillIcon } from "@openalley/ui/components/marketplace/skill-icon";
import { cx } from "@openalley/web3/utils";

export function DemoSkillTile({
  skill,
  selected,
  onSelect
}: {
  skill: MarketplaceSkill;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="focus-ring group h-full rounded-lg text-left"
      aria-pressed={selected}
    >
      <article
        className={cx(
          "flex h-full flex-col rounded-lg border border-line bg-white p-5 shadow-sm transition group-hover:-translate-y-0.5 group-hover:border-moss/30 group-hover:shadow-soft",
          selected && "border-moss ring-2 ring-mint"
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <SkillIcon iconKey={skill.iconKey} />
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{skill.version}</span>
        </div>
        <div className="mt-4 flex-1">
          <h3 className="text-lg font-semibold leading-tight text-ink">{skill.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{skill.summary}</p>
        </div>
        <div className="mt-4">
          <SkillBadges skill={skill} dense />
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm">
          <div className="flex min-w-0 items-center gap-1 font-medium text-slate-700">
            <span className="truncate">{skill.publisherName}</span>
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-moss" />
          </div>
          <div className="shrink-0 font-semibold text-ink">{skill.priceEth} ETH</div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <RiskBadge risk={skill.riskLevel} />
          <span className="text-xs text-slate-500">{skill.installs} installs</span>
        </div>
      </article>
    </button>
  );
}
