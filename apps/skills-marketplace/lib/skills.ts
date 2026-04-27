import { getSkillBySlug } from "@openalley/data/skills";
import { getServerEnv } from "./env";

export const GMAIL_MANAGER_SLUG = "gmail-inbox-summarizer";

export function getGmailManagerSkill() {
  const skill = getSkillBySlug(GMAIL_MANAGER_SLUG);
  if (!skill) {
    throw new Error(`Skill slug ${GMAIL_MANAGER_SLUG} is not defined in the catalog.`);
  }

  return {
    ...skill,
    onchainId: BigInt(getServerEnv().GMAIL_MANAGER_ONCHAIN_SKILL_ID)
  };
}
