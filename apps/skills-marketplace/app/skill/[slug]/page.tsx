import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink, FileCode2, LockKeyhole, ShieldCheck, TerminalSquare } from "lucide-react";
import { BuyLicensePanel } from "@openalley/ui/components/marketplace/buy-license-panel";
import { RiskBadge, SkillBadges } from "@openalley/ui/components/marketplace/skill-badges";
import { SkillIcon } from "@openalley/ui/components/marketplace/skill-icon";
import { getSkillBySlug, marketplaceSkills } from "@openalley/data/skills";
import { formatAddress, formatCid, ipfsUrl } from "@openalley/web3/utils";

export function generateStaticParams() {
  return marketplaceSkills.map((skill) => ({ slug: skill.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);

  return {
    title: skill ? `${skill.name} | OpenAlley Skill Market` : "Skill not found",
    description: skill?.summary
  };
}

export default async function SkillDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);

  if (!skill) notFound();

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div>
          <div className="rounded-lg border border-line bg-white p-6 shadow-soft">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex gap-4">
                <SkillIcon iconKey={skill.iconKey} className="h-14 w-14" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-4xl font-semibold tracking-normal text-ink">{skill.name}</h1>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">
                      {skill.version}
                    </span>
                  </div>
                  <p className="mt-3 max-w-3xl text-lg leading-8 text-slate-600">{skill.summary}</p>
                </div>
              </div>
              <RiskBadge risk={skill.riskLevel} />
            </div>
            <div className="mt-6">
              <SkillBadges skill={skill} />
            </div>
            <div className="mt-6 grid gap-4 border-t border-line pt-6 md:grid-cols-3">
              <div>
                <div className="text-sm text-slate-500">Publisher</div>
                <div className="mt-1 font-semibold text-ink">{skill.publisherName}</div>
                <div className="text-sm text-slate-500">{formatAddress(skill.publisherAddress)}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">Category</div>
                <div className="mt-1 font-semibold text-ink">{skill.category}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">Installs</div>
                <div className="mt-1 font-semibold text-ink">{skill.installs}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-lg font-semibold text-ink">
                <ShieldCheck className="h-5 w-5 text-moss" />
                Permission transparency
              </div>
              <div className="mt-4 space-y-4">
                {skill.requiredPermissions.map((permission) => (
                  <div key={permission.name} className="rounded-md border border-line bg-paper p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-ink">{permission.name}</div>
                        <div className="mt-1 text-sm text-slate-500">{permission.scope}</div>
                      </div>
                      <span className={permission.requirement === "Required" ? "text-sm font-semibold text-moss" : "text-sm font-semibold text-amber-600"}>
                        {permission.requirement}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{permission.reason}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-lg font-semibold text-ink">
                <LockKeyhole className="h-5 w-5 text-moss" />
                Runtime compatibility
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {skill.agentCompatibility.map((item) => (
                  <span key={item} className="rounded-full bg-mint px-3 py-1 text-sm font-semibold text-moss">
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-6">
                <div className="flex items-center gap-2 font-semibold text-ink">
                  <TerminalSquare className="h-4 w-4 text-moss" />
                  Tools and APIs
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skill.toolsUsed.map((tool) => (
                    <span key={tool} className="rounded-md border border-line bg-paper px-3 py-2 text-sm text-slate-700">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                <div className="flex items-center gap-2 font-semibold text-ink">
                  <FileCode2 className="h-4 w-4 text-moss" />
                  Package
                </div>
                <div className="mt-3 space-y-2 text-sm">
                  <a
                    href={ipfsUrl(skill.metadataCid)}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring inline-flex items-center gap-1 rounded-md text-moss hover:text-ink"
                  >
                    Metadata {formatCid(skill.metadataCid)}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <br />
                  <a
                    href={ipfsUrl(skill.packageCid)}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring inline-flex items-center gap-1 rounded-md text-moss hover:text-ink"
                  >
                    Package {formatCid(skill.packageCid)}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-6 rounded-lg border border-line bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Install instructions</h2>
            <p className="mt-3 leading-7 text-slate-600">{skill.installInstructions}</p>
          </section>
        </div>
        <BuyLicensePanel skill={skill} />
      </div>
    </section>
  );
}
