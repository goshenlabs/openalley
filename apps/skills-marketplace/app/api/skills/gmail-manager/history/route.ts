import { NextRequest, NextResponse } from "next/server";
import type { Address } from "@openalley/types/marketplace";
import { getSessionWalletFromRequest } from "@/lib/session";
import { listActionHistory } from "@/lib/repositories";
import { getGmailManagerSkill } from "@/lib/skills";

export async function GET(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const skill = getGmailManagerSkill();
    const history = await listActionHistory(walletAddress as Address, skill.slug);
    return NextResponse.json({ history });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load action history." },
      { status: 400 }
    );
  }
}
