import { BarChart3, CalendarDays, Mail, MessageSquareText, Search, ShieldCheck } from "lucide-react";
import type { MarketplaceSkill } from "@openalley/types/marketplace";
import { cx } from "@openalley/web3/utils";

const iconMap = {
  mail: Mail,
  shield: ShieldCheck,
  search: Search,
  calendar: CalendarDays,
  chart: BarChart3,
  message: MessageSquareText
};

const toneMap = {
  mail: "bg-frost text-blue-600",
  shield: "bg-mint text-moss",
  search: "bg-emerald-50 text-emerald-700",
  calendar: "bg-sky-50 text-sky-700",
  chart: "bg-amber-50 text-amber-700",
  message: "bg-rose-50 text-rose-700"
};

export function SkillIcon({
  iconKey,
  className
}: {
  iconKey: MarketplaceSkill["iconKey"];
  className?: string;
}) {
  const Icon = iconMap[iconKey];

  return (
    <div className={cx("flex h-12 w-12 items-center justify-center rounded-md", toneMap[iconKey], className)}>
      <Icon className="h-6 w-6" aria-hidden="true" />
    </div>
  );
}
