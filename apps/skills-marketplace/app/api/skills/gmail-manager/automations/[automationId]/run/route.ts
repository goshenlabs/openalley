import { NextRequest, NextResponse } from "next/server";
import type { Address } from "@openalley/types/marketplace";
import { getSessionWalletFromRequest } from "@/lib/session";
import { runAutomationNow } from "@/lib/automation-service";

export async function POST(request: NextRequest, context: { params: Promise<{ automationId: string }> }) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const { automationId } = await context.params;
    const result = await runAutomationNow(automationId, walletAddress as Address);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to run automation." },
      { status: 400 }
    );
  }
}
