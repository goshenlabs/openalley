import { NextRequest, NextResponse } from "next/server";
import { exchangeGoogleCode, verifyOAuthState } from "@/lib/oauth-google";
import { ensureUserForWallet } from "@/lib/repositories";
import { upsertGoogleIntegration } from "@/lib/gmail-client";

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code");
    const state = request.nextUrl.searchParams.get("state");

    if (!code || !state) {
      return NextResponse.json({ error: "Missing OAuth callback code or state." }, { status: 400 });
    }

    const verifiedState = verifyOAuthState(state);
    const tokenPayload = await exchangeGoogleCode(code);

    if (!tokenPayload.refresh_token) {
      return NextResponse.json(
        {
          error:
            "Google did not return a refresh token. Re-consent with prompt=consent and access_type=offline in your OAuth setup."
        },
        { status: 400 }
      );
    }

    const userId = await ensureUserForWallet(verifiedState.walletAddress);
    const accessToken = tokenPayload.access_token;
    const refreshToken = tokenPayload.refresh_token;

    if (!accessToken || !refreshToken) {
      return NextResponse.json({ error: "Google OAuth token response is incomplete." }, { status: 400 });
    }

    await upsertGoogleIntegration({
      userId,
      walletAddress: verifiedState.walletAddress,
      accessToken,
      refreshToken,
      expiresIn: tokenPayload.expires_in ?? 3600,
      scopes: (tokenPayload.scope ?? "").split(" ").filter(Boolean),
      sendScopeEnabled: verifiedState.sendScopeEnabled
    });

    const destination = new URL(`/workspace/gmail-manager?connected=gmail`, request.nextUrl.origin);
    return NextResponse.redirect(destination);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gmail OAuth callback failed." },
      { status: 400 }
    );
  }
}
