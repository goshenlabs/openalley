import { notFound } from "next/navigation";
import { getSkillBySlug } from "@openalley/data/skills";
import { WorkspaceClient } from "./workspace-client";

export default async function SkillWorkspacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const skill = getSkillBySlug(slug);

  if (!skill || skill.runtimeType === "package") {
    notFound();
  }

  return (
    <section className="mx-auto max-w-[96rem] px-4 py-10 sm:px-6 lg:px-8">
      <WorkspaceClient slug={slug} />
    </section>
  );
}
