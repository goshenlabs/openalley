import { ExternalLink, FileCode2, ShieldCheck } from "lucide-react";
import type { MarketplaceSkill } from "@openalley/types/marketplace";
import { SkillBadges, RiskBadge } from "@openalley/ui/components/marketplace/skill-badges";
import { SkillIcon } from "@openalley/ui/components/marketplace/skill-icon";
import { formatAddress, formatCid, ipfsUrl } from "@openalley/web3/utils";

export function PermissionDrawer({ skill }: { skill: MarketplaceSkill }) {
  return (
    <aside className="border-l border-line bg-white p-5 lg:w-80">
      <div className="flex items-start gap-3">
        <SkillIcon iconKey={skill.iconKey} />
        <div>
          <h3 className="font-semibold leading-tight text-ink">{skill.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{skill.version}</p>
        </div>
      </div>
      <div className="mt-4">
        <SkillBadges skill={skill} dense />
      </div>
      <div className="mt-5 border-t border-line pt-5">
        <div className="text-xs uppercase tracking-wide text-slate-500">Developer</div>
        <div className="mt-1 font-semibold text-ink">{skill.publisherName}</div>
        <div className="text-xs text-slate-500">{formatAddress(skill.publisherAddress)}</div>
      </div>
      <section className="mt-5 border-t border-line pt-5">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <ShieldCheck className="h-4 w-4 text-moss" />
          Permissions
        </div>
        <div className="mt-3 space-y-3">
          {skill.requiredPermissions.map((permission) => (
            <div key={permission.name} className="flex items-start justify-between gap-3 text-sm">
              <div>
                <div className="font-medium text-slate-800">{permission.name}</div>
                <div className="text-xs text-slate-500">{permission.scope}</div>
              </div>
              <span className={permission.requirement === "Required" ? "text-moss" : "text-amber-600"}>
                {permission.requirement}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-5 border-t border-line pt-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ink">Risk level</span>
          <RiskBadge risk={skill.riskLevel} />
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This skill declares external tools and permission scopes before installation.
        </p>
      </section>
      <section className="mt-5 border-t border-line pt-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <FileCode2 className="h-4 w-4 text-moss" />
          Package CID
        </div>
        <a
          href={ipfsUrl(skill.packageCid)}
          target="_blank"
          rel="noreferrer"
          className="focus-ring mt-2 inline-flex items-center gap-1 rounded-md text-sm text-moss hover:text-ink"
        >
          {formatCid(skill.packageCid)}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </section>
    </aside>
  );
}
