import { randomUUID } from "node:crypto";
import { verifyMessage } from "viem";
import type { Address } from "@openalley/types/marketplace";
import { dbQuery } from "./db";

export function walletChallengeMessage(nonce: string) {
  return `OpenAlley wallet authentication nonce: ${nonce}`;
}

export async function createWalletNonce(walletAddress: Address) {
  const nonce = randomUUID();
  await dbQuery(
    `insert into wallet_nonces (wallet_address, nonce, expires_at)
     values ($1, $2, now() + interval '10 minutes')`,
    [walletAddress.toLowerCase(), nonce]
  );
  return nonce;
}

export async function verifyWalletSignature(walletAddress: Address, nonce: string, signature: `0x${string}`) {
  const row = await dbQuery<{ nonce: string }>(
    `delete from wallet_nonces
     where wallet_address = $1 and nonce = $2 and expires_at > now()
     returning nonce`,
    [walletAddress.toLowerCase(), nonce]
  );

  if (!row.rows[0]) return false;

  return verifyMessage({
    address: walletAddress,
    message: walletChallengeMessage(nonce),
    signature
  });
}
