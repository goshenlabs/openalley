import { PublishSkillForm } from "@openalley/ui/components/publish/publish-skill-form";

export default function PublishPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold text-moss">Developer publish flow</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-normal text-ink">Publish an AI agent skill</h1>
        <p className="mt-3 text-lg leading-8 text-slate-600">
          Pin the skill manifest and package reference to IPFS, then publish the price, category, CIDs, and active
          status on Base.
        </p>
      </div>
      <PublishSkillForm />
    </section>
  );
}
