import { NextRequest, NextResponse } from "next/server";
import { getSessionWalletFromRequest } from "@/lib/session";
import { ensureUserForWallet } from "@/lib/repositories";
import { getGoogleIntegration } from "@/lib/gmail-client";

export async function GET(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ connected: false, reason: "Wallet not authenticated." }, { status: 401 });
    }

    const userId = await ensureUserForWallet(walletAddress);
    const integration = await getGoogleIntegration(userId);

    if (!integration) {
      return NextResponse.json({ connected: false });
    }

    return NextResponse.json({
      connected: true,
      scopes: integration.scopes,
      sendScopeEnabled: integration.send_scope_enabled
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to resolve Gmail integration status." },
      { status: 400 }
    );
  }
}
