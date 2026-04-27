import { NextRequest, NextResponse } from "next/server";
import type { Address } from "@openalley/types/marketplace";
import { getSessionWalletFromRequest } from "@/lib/session";
import { getGmailManagerSkill } from "@/lib/skills";
import { checkWalletLicense } from "@/lib/license";
import { ensureUserForWallet, listActionHistory, listPendingConfirmations } from "@/lib/repositories";
import { getGoogleIntegration } from "@/lib/gmail-client";
import { getAutomationsForWallet } from "@/lib/automation-service";

export async function GET(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const skill = getGmailManagerSkill();
    const licensed = await checkWalletLicense(skill.onchainId, walletAddress as Address);

    if (!licensed) {
      return NextResponse.json({ error: "Onchain license required for this hosted skill." }, { status: 403 });
    }

    const userId = await ensureUserForWallet(walletAddress as Address);
    const integration = await getGoogleIntegration(userId);
    const automations = await getAutomationsForWallet(walletAddress as Address, skill.slug);
    const actionHistory = await listActionHistory(walletAddress as Address, skill.slug);
    const confirmations = await listPendingConfirmations(walletAddress as Address, skill.slug);

    return NextResponse.json({
      skill,
      integration: integration
        ? {
            connected: true,
            scopes: integration.scopes,
            sendScopeEnabled: integration.send_scope_enabled
          }
        : { connected: false },
      automations,
      actionHistory,
      confirmations
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load hosted skill workspace." },
      { status: 400 }
    );
  }
}
