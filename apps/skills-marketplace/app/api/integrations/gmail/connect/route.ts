import { NextRequest, NextResponse } from "next/server";
import { buildGoogleOAuthUrl } from "@/lib/oauth-google";
import { getSessionWalletFromRequest } from "@/lib/session";

export async function GET(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required. Authenticate wallet first." }, { status: 401 });
    }

    const sendScopeEnabled = request.nextUrl.searchParams.get("enableSend") === "true";
    const url = buildGoogleOAuthUrl(walletAddress, sendScopeEnabled);

    return NextResponse.redirect(url);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to start Gmail OAuth flow." },
      { status: 400 }
    );
  }
}
