import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { Address } from "@openalley/types/marketplace";
import { createWalletSessionToken, OPENALLEY_SESSION_COOKIE } from "@/lib/session";
import { verifyWalletSignature } from "@/lib/wallet-auth";

const bodySchema = z.object({
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  nonce: z.string().uuid(),
  signature: z.string().regex(/^0x[a-fA-F0-9]{130}$/)
});

export async function POST(request: NextRequest) {
  try {
    const payload = bodySchema.parse(await request.json());

    const valid = await verifyWalletSignature(
      payload.walletAddress as Address,
      payload.nonce,
      payload.signature as `0x${string}`
    );

    if (!valid) {
      return NextResponse.json({ error: "Wallet signature verification failed." }, { status: 401 });
    }

    const sessionToken = createWalletSessionToken(payload.walletAddress as Address);
    const response = NextResponse.json({ walletAddress: payload.walletAddress });

    response.cookies.set({
      name: OPENALLEY_SESSION_COOKIE,
      value: sessionToken,
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Wallet verification failed." },
      { status: 400 }
    );
  }
}
