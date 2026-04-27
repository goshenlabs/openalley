import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCode2, LockKeyhole, RefreshCw, ShieldCheck } from "lucide-react";
import { LandingMarketplaceDemo } from "@openalley/ui/components/marketplace/landing-marketplace-demo";
import { getFeaturedSkills, marketplaceSkills } from "@openalley/data/skills";

const featureItems = [
  { icon: RefreshCw, label: "Browse reusable skills" },
  { icon: ShieldCheck, label: "Publish safely" },
  { icon: LockKeyhole, label: "Permission transparency" },
  { icon: FileCode2, label: "Base + IPFS" }
];

export default function HomePage() {
  const featuredSkills = getFeaturedSkills();
  const latestSkill = featuredSkills[0] ?? marketplaceSkills[0]!;

  return (
    <>
      <section className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-[96rem] items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[0.68fr_1.32fr] lg:px-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-sm font-semibold text-moss shadow-sm">
            <CheckCircle2 className="h-4 w-4" />
            Base-native licensing for agent packages
          </div>
          <h1 className="mt-8 max-w-2xl text-5xl font-semibold leading-[1.04] tracking-normal text-ink 2xl:text-6xl">
            AI agent skills, licensed onchain
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Discover, buy, install, and publish reusable AI agent skills with transparent permissions, IPFS packages,
            and wallet-owned licenses.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/marketplace"
              className="focus-ring inline-flex h-14 items-center justify-center gap-3 rounded-md bg-moss px-6 font-semibold text-white shadow-soft transition hover:bg-ink"
            >
              Browse skills
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/publish"
              className="focus-ring inline-flex h-14 items-center justify-center gap-3 rounded-md border border-moss bg-white px-6 font-semibold text-moss transition hover:bg-mint"
            >
              Publish a skill
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {featureItems.map((item) => (
              <div key={item.label}>
                <div className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-white text-moss shadow-sm">
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="mt-3 text-sm font-medium leading-5 text-slate-700">{item.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-10 rounded-lg border border-line bg-white/80 p-4 shadow-sm">
            <div className="text-sm font-semibold text-moss">Latest license receipt</div>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold text-ink">{latestSkill.name} {latestSkill.version}</div>
                <div className="text-sm text-slate-500">License 0x7aC3...B2f9 · Apr 21, 2026 14:42 UTC</div>
              </div>
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-mint px-3 py-1 text-sm font-semibold text-moss">
                <CheckCircle2 className="h-4 w-4" />
                Onchain
              </span>
            </div>
          </div>
        </div>
        <LandingMarketplaceDemo />
      </section>

      <section id="docs" className="border-y border-line bg-white/70">
        <div className="mx-auto grid max-w-[96rem] gap-8 px-4 py-16 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-moss">Permission-first packages</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">Built for AI agent skills only</h2>
          </div>
          <div className="lg:col-span-2 grid gap-4 md:grid-cols-3">
            {[
              ["Safe execution", "Each skill declares tools, APIs, scopes, risk level, and install instructions before purchase."],
              ["Portable metadata", "Skill manifests and package references are pinned to IPFS for reproducible installation."],
              ["Onchain licensing", "Publishers, prices, categories, active status, and license receipts are tracked on Base."]
            ].map(([title, body]) => (
              <article key={title} className="rounded-lg border border-line bg-paper p-5">
                <h3 className="font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
