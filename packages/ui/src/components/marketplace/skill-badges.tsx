import { Boxes, Cable, LockKeyhole, ShieldAlert } from "lucide-react";
import type { MarketplaceSkill, RiskLevel } from "@openalley/types/marketplace";
import { cx, riskTone } from "@openalley/web3/utils";

function runtimeTone(runtimeType: MarketplaceSkill["runtimeType"]) {
  switch (runtimeType) {
    case "hosted":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "hybrid":
      return "border-violet-200 bg-violet-50 text-violet-700";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
}

export function SkillBadges({ skill, dense = false }: { skill: MarketplaceSkill; dense?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
        <Cable className="h-3.5 w-3.5" /> {dense ? "Base" : skill.chain}
      </span>
      <span className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-mint px-2 py-1 text-xs font-medium text-moss">
        <Boxes className="h-3.5 w-3.5" /> IPFS
      </span>
      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700">
        <LockKeyhole className="h-3.5 w-3.5" /> {dense ? "Perms" : "Permissions"}
      </span>
      <span
        className={cx(
          "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium capitalize",
          runtimeTone(skill.runtimeType)
        )}
      >
        {skill.runtimeType}
      </span>
    </div>
  );
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", riskTone(risk))}>
      <ShieldAlert className="h-3.5 w-3.5" />
      {risk}
    </span>
  );
}
