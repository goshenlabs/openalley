import { CheckCircle2, KeyRound, PackageCheck } from "lucide-react";
import { DashboardSkillRow } from "@openalley/ui/components/dashboard/dashboard-skill-row";
import { getSkillBySlug, userLicenses } from "@openalley/data/skills";

export default function DashboardPage() {
  const licensedSkills = userLicenses.flatMap((license) => {
    const skill = getSkillBySlug(license.skillSlug);
    return skill ? [{ license, skill }] : [];
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-semibold text-moss">User dashboard</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-normal text-ink">Purchased skills</h1>
          <p className="mt-3 text-lg leading-8 text-slate-600">
            Wallet-owned licenses with package CIDs, install material, and audit-friendly permission records.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-white p-5 shadow-sm">
              <KeyRound className="h-5 w-5 text-moss" />
              <div className="mt-4 text-3xl font-semibold text-ink">{licensedSkills.length}</div>
              <div className="text-sm text-slate-500">Active licenses</div>
            </div>
            <div className="rounded-lg border border-line bg-white p-5 shadow-sm">
              <PackageCheck className="h-5 w-5 text-moss" />
              <div className="mt-4 text-3xl font-semibold text-ink">2</div>
              <div className="text-sm text-slate-500">Installed agents</div>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-semibold text-moss">
            <CheckCircle2 className="h-4 w-4" />
            License receipts synced from Base
          </div>
          <div className="mt-3 text-sm leading-6 text-slate-600">
            Demo data is shaped to match the onchain contract output. Connect a deployed contract to hydrate this view
            from wallet licenses.
          </div>
        </div>
      </div>
      <div className="mt-8 space-y-4">
        {licensedSkills.map(({ license, skill }) => (
          <DashboardSkillRow key={license.id} skill={skill} license={license} mode="buyer" />
        ))}
      </div>
    </section>
  );
}
