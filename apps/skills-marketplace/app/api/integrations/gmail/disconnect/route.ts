import { NextRequest, NextResponse } from "next/server";
import { getSessionWalletFromRequest } from "@/lib/session";
import { ensureUserForWallet } from "@/lib/repositories";
import { disconnectGoogleIntegration } from "@/lib/gmail-client";

export async function POST(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const userId = await ensureUserForWallet(walletAddress);
    await disconnectGoogleIntegration(userId);

    return NextResponse.json({ disconnected: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to disconnect Gmail integration." },
      { status: 400 }
    );
  }
}
