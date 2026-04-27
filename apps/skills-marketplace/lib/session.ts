import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { Address } from "@openalley/types/marketplace";
import { getServerEnv } from "./env";

export const OPENALLEY_SESSION_COOKIE = "openalley_session";

type SessionPayload = {
  walletAddress: Address;
  exp: number;
};

function base64url(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function sign(value: string) {
  return createHmac("sha256", getServerEnv().ENCRYPTION_SECRET).update(value).digest("base64url");
}

function unsafeDecode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

export function createWalletSessionToken(walletAddress: Address, ttlSeconds = 60 * 60 * 24 * 7) {
  const payload: SessionPayload = {
    walletAddress,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds
  };
  const encodedPayload = base64url(JSON.stringify(payload));
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function parseWalletSessionToken(token?: string | null): SessionPayload | null {
  if (!token) return null;

  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;

  const expectedSig = sign(encodedPayload);
  const isValid = timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig));
  if (!isValid) return null;

  const payload = JSON.parse(unsafeDecode(encodedPayload)) as SessionPayload;
  if (payload.exp < Math.floor(Date.now() / 1000)) return null;

  return payload;
}

export async function getSessionWalletFromCookies() {
  const jar = await cookies();
  const payload = parseWalletSessionToken(jar.get(OPENALLEY_SESSION_COOKIE)?.value);
  return payload?.walletAddress;
}

export function getSessionWalletFromRequest(request: NextRequest) {
  const payload = parseWalletSessionToken(request.cookies.get(OPENALLEY_SESSION_COOKIE)?.value);
  return payload?.walletAddress;
}
