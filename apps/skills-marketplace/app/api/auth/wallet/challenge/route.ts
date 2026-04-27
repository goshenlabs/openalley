import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { Address } from "@openalley/types/marketplace";
import { createWalletNonce, walletChallengeMessage } from "@/lib/wallet-auth";

const bodySchema = z.object({
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/)
});

export async function POST(request: NextRequest) {
  try {
    const parsed = bodySchema.parse(await request.json());
    const nonce = await createWalletNonce(parsed.walletAddress as Address);

    return NextResponse.json({
      nonce,
      message: walletChallengeMessage(nonce)
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create wallet challenge." },
      { status: 400 }
    );
  }
}
