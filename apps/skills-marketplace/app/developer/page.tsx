import Link from "next/link";
import { ArrowRight, BadgeDollarSign, Boxes, RadioTower } from "lucide-react";
import { DashboardSkillRow } from "@openalley/ui/components/dashboard/dashboard-skill-row";
import { marketplaceSkills } from "@openalley/data/skills";

export default function DeveloperDashboardPage() {
  const published = marketplaceSkills.slice(0, 4);
  const totalInstalls = published.reduce((sum, skill) => sum + skill.installs, 0);
  const totalRevenue = published.reduce((sum, skill) => sum + Number(skill.priceEth) * skill.installs, 0);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-moss">Developer dashboard</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-normal text-ink">Published skills</h1>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-slate-600">
            Track active listings, package CIDs, install demand, and publisher revenue from licensed AI agent skills.
          </p>
        </div>
        <Link
          href="/publish"
          className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md bg-moss px-5 font-semibold text-white hover:bg-ink"
        >
          Publish a skill
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-line bg-white p-5 shadow-sm">
          <Boxes className="h-5 w-5 text-moss" />
          <div className="mt-4 text-3xl font-semibold text-ink">{published.length}</div>
          <div className="text-sm text-slate-500">Active listings</div>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 shadow-sm">
          <RadioTower className="h-5 w-5 text-moss" />
          <div className="mt-4 text-3xl font-semibold text-ink">{totalInstalls}</div>
          <div className="text-sm text-slate-500">License events</div>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 shadow-sm">
          <BadgeDollarSign className="h-5 w-5 text-moss" />
          <div className="mt-4 text-3xl font-semibold text-ink">{totalRevenue.toFixed(2)} ETH</div>
          <div className="text-sm text-slate-500">Gross marketplace volume</div>
        </div>
      </div>
      <div className="mt-8 space-y-4">
        {published.map((skill) => (
          <DashboardSkillRow key={skill.slug} skill={skill} mode="developer" />
        ))}
      </div>
    </section>
  );
}
