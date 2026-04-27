import { createHmac, timingSafeEqual } from "node:crypto";
import type { Address } from "@openalley/types/marketplace";
import { getServerEnv } from "./env";

const googleBaseScopes: string[] = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/gmail.compose"
];

type OAuthState = {
  walletAddress: Address;
  sendScopeEnabled: boolean;
  exp: number;
};

function base64url(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decodeBase64url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(value: string) {
  return createHmac("sha256", getServerEnv().ENCRYPTION_SECRET).update(value).digest("base64url");
}

export function getGoogleScopes(sendScopeEnabled: boolean) {
  const scopes = [...googleBaseScopes];
  if (sendScopeEnabled) {
    scopes.push("https://www.googleapis.com/auth/gmail.send");
  }

  return scopes;
}

export function createOAuthState(walletAddress: Address, sendScopeEnabled: boolean) {
  const payload: OAuthState = {
    walletAddress,
    sendScopeEnabled,
    exp: Math.floor(Date.now() / 1000) + 60 * 10
  };

  const encoded = base64url(JSON.stringify(payload));
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifyOAuthState(state: string): OAuthState {
  const [encoded, sig] = state.split(".");
  if (!encoded || !sig) {
    throw new Error("OAuth state is malformed.");
  }

  const expected = sign(encoded);
  const same = timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!same) {
    throw new Error("OAuth state signature is invalid.");
  }

  const payload = JSON.parse(decodeBase64url(encoded)) as OAuthState;
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("OAuth state has expired.");
  }

  return payload;
}

export function buildGoogleOAuthUrl(walletAddress: Address, sendScopeEnabled: boolean) {
  const env = getServerEnv();
  const state = createOAuthState(walletAddress, sendScopeEnabled);

  const query = new URLSearchParams({
    client_id: env.GOOGLE_OAUTH_CLIENT_ID,
    redirect_uri: env.GOOGLE_OAUTH_REDIRECT_URI,
    response_type: "code",
    access_type: "offline",
    include_granted_scopes: "true",
    prompt: "consent",
    scope: getGoogleScopes(sendScopeEnabled).join(" "),
    state
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${query.toString()}`;
}

export async function exchangeGoogleCode(code: string) {
  const env = getServerEnv();

  const body = new URLSearchParams({
    code,
    client_id: env.GOOGLE_OAUTH_CLIENT_ID,
    client_secret: env.GOOGLE_OAUTH_CLIENT_SECRET,
    redirect_uri: env.GOOGLE_OAUTH_REDIRECT_URI,
    grant_type: "authorization_code"
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });

  const payload = (await response.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
    token_type?: string;
    error?: string;
    error_description?: string;
  };

  if (!response.ok || !payload.access_token) {
    throw new Error(payload.error_description || payload.error || "Google OAuth token exchange failed.");
  }

  return payload;
}
