import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { Address } from "@openalley/types/marketplace";
import { getSessionWalletFromRequest } from "@/lib/session";
import { runGmailInstruction } from "@/lib/workspace-service";

const bodySchema = z.object({
  instruction: z.string().min(1).max(4000)
});

export async function POST(request: NextRequest) {
  try {
    const walletAddress = getSessionWalletFromRequest(request);
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet session required." }, { status: 401 });
    }

    const body = bodySchema.parse(await request.json());
    const result = await runGmailInstruction({
      walletAddress: walletAddress as Address,
      instruction: body.instruction
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to execute Gmail workspace instruction." },
      { status: 400 }
    );
  }
}
