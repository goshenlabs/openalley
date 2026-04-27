"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { marketplaceSkills } from "@openalley/data/skills";
import { DemoSkillTile } from "@openalley/ui/components/marketplace/demo-skill-tile";
import { PermissionDrawer } from "@openalley/ui/components/marketplace/permission-drawer";
import type { MarketplaceSkill } from "@openalley/types/marketplace";

export function LandingMarketplaceDemo() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MarketplaceSkill>(marketplaceSkills[0]);

  const visibleSkills = useMemo(() => {
    return marketplaceSkills
      .filter((skill) => `${skill.name} ${skill.summary}`.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 4);
  }, [query]);

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white shadow-panel">
      <div className="border-b border-line p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h2 className="text-2xl font-semibold text-ink">Marketplace</h2>
          <div className="flex flex-1 gap-3 md:max-w-xl">
            <label className="relative flex-1">
              <span className="sr-only">Search skills</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search skills..."
                className="focus-ring h-11 w-full rounded-md border border-line bg-paper pl-10 pr-3 text-sm text-ink placeholder:text-slate-400"
              />
            </label>
            <Link
              href="/marketplace"
              className="focus-ring inline-flex h-11 items-center gap-2 rounded-md border border-line bg-paper px-4 text-sm font-semibold text-ink hover:border-moss/40"
            >
              All skills
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-[1fr_19rem]">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          {visibleSkills.map((skill) => (
            <DemoSkillTile
              key={skill.slug}
              skill={skill}
              selected={selected.slug === skill.slug}
              onSelect={() => setSelected(skill)}
            />
          ))}
        </div>
        <PermissionDrawer skill={selected} />
      </div>
    </div>
  );
}
