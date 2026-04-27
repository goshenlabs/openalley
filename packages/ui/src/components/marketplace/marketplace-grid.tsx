"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { SkillCard } from "@openalley/ui/components/marketplace/skill-card";
import type { MarketplaceSkill, RiskLevel, SkillCategory } from "@openalley/types/marketplace";

const categories: Array<SkillCategory | "All"> = ["All", "Productivity", "Research", "Security", "Support", "Scheduling", "Finance"];
const risks: Array<RiskLevel | "All"> = ["All", "Low", "Medium", "High", "Critical"];

export function MarketplaceGrid({ skills }: { skills: MarketplaceSkill[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [risk, setRisk] = useState<(typeof risks)[number]>("All");

  const filtered = useMemo(() => {
    return skills.filter((skill) => {
      const matchesQuery = `${skill.name} ${skill.summary} ${skill.toolsUsed.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesCategory = category === "All" || skill.category === category;
      const matchesRisk = risk === "All" || skill.riskLevel === risk;

      return matchesQuery && matchesCategory && matchesRisk;
    });
  }, [category, query, risk, skills]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-moss">Browse reusable skills</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-normal text-ink">Skill marketplace</h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Compare packages by compatibility, permission scope, risk, price, and onchain license state.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative min-w-0 sm:w-72">
            <span className="sr-only">Search marketplace</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by skill or tool..."
              className="focus-ring h-11 w-full rounded-md border border-line bg-white pl-10 pr-3 text-sm"
            />
          </label>
          <label className="relative">
            <span className="sr-only">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as typeof category)}
              className="focus-ring h-11 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink"
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="relative">
            <span className="sr-only">Risk level</span>
            <select
              value={risk}
              onChange={(event) => setRisk(event.target.value as typeof risk)}
              className="focus-ring h-11 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink"
            >
              {risks.map((item) => (
                <option key={item} value={item}>
                  {item} risk
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
        <SlidersHorizontal className="h-4 w-4" />
        {filtered.length} active skills match current filters
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((skill) => (
          <SkillCard key={skill.slug} skill={skill} />
        ))}
      </div>
    </section>
  );
}
