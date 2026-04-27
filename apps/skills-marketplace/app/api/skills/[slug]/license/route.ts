import { NextRequest, NextResponse } from "next/server";
import { getSkillBySlug } from "@openalley/data/skills";
import type { Address } from "@openalley/types/marketplace";
import { checkWalletLicense } from "@/lib/license";
import { getSessionWalletFromRequest } from "@/lib/session";
import { ensureUserForWallet } from "@/lib/repositories";
import { dbQuery } from "@/lib/db";
import { getServerEnv } from "@/lib/env";

export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ licensed: false, reason: "Wallet session required." }, { status: 401 });
    }

    const { slug } = await context.params;
    const skill = getSkillBySlug(slug);

    if (!skill) {
      return NextResponse.json({ error: `Skill ${slug} not found.` }, { status: 404 });
    }

    const skillId = slug === "gmail-inbox-summarizer" ? BigInt(getServerEnv().GMAIL_MANAGER_ONCHAIN_SKILL_ID) : skill.onchainId;
    const licensed = await checkWalletLicense(skillId, walletAddress as Address);

    const userId = await ensureUserForWallet(walletAddress as Address);
    await dbQuery(
      `insert into licenses (user_id, wallet_address, skill_slug, onchain_skill_id, owned, checked_at)
       values ($1,$2,$3,$4,$5,now())
       on conflict (wallet_address, skill_slug)
       do update set owned = excluded.owned, checked_at = now()`,
      [userId, walletAddress.toLowerCase(), slug, skillId.toString(), licensed]
    );

    return NextResponse.json({ licensed, skillId: skillId.toString(), walletAddress });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to verify onchain license." },
      { status: 400 }
    );
  }
}
