import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { Address } from "@openalley/types/marketplace";
import { getSessionWalletFromRequest } from "@/lib/session";
import { getAutomationHistory, setAutomationStatus } from "@/lib/automation-service";

const bodySchema = z.object({
  status: z.enum(["active", "paused"])
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ automationId: string }> }) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const body = bodySchema.parse(await request.json());
    const { automationId } = await context.params;

    await setAutomationStatus(automationId, walletAddress as Address, body.status);
    return NextResponse.json({ updated: true, status: body.status });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update automation status." },
      { status: 400 }
    );
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ automationId: string }> }) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const { automationId } = await context.params;
    const runs = await getAutomationHistory(automationId);

    return NextResponse.json({ runs });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load automation run history." },
      { status: 400 }
    );
  }
}
