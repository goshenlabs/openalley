import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { Address } from "@openalley/types/marketplace";
import { getSessionWalletFromRequest } from "@/lib/session";
import { resolveGmailConfirmation } from "@/lib/workspace-service";

const bodySchema = z.object({
  decision: z.enum(["approve", "reject"])
});

export async function POST(request: NextRequest, context: { params: Promise<{ confirmationId: string }> }) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const { confirmationId } = await context.params;
    const body = bodySchema.parse(await request.json());

    const result = await resolveGmailConfirmation({
      walletAddress: walletAddress as Address,
      confirmationId,
      decision: body.decision
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to resolve confirmation." },
      { status: 400 }
    );
  }
}
