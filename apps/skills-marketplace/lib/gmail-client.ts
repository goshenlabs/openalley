import { encryptSecret, decryptSecret } from "./crypto";
import { dbQuery } from "./db";
import { getServerEnv } from "./env";

type StoredIntegration = {
  integration_id: string;
  access_token_encrypted: string;
  refresh_token_encrypted: string;
  expires_at: string;
  scopes: string[];
  send_scope_enabled: boolean;
};

async function gmailFetch<T>(accessToken: string, path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gmail API request failed (${response.status}): ${text}`);
  }

  return response.json() as Promise<T>;
}

export async function upsertGoogleIntegration(input: {
  userId: string;
  walletAddress: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  scopes: string[];
  sendScopeEnabled: boolean;
}) {
  await dbQuery(
    `insert into integrations (user_id, wallet_address, provider, product, connected, scopes, send_scope_enabled)
     values ($1, $2, 'google', 'gmail', true, $3::text[], $4)
     on conflict (user_id, provider, product)
     do update set connected = true, scopes = excluded.scopes, send_scope_enabled = excluded.send_scope_enabled, updated_at = now()`,
    [input.userId, input.walletAddress.toLowerCase(), input.scopes, input.sendScopeEnabled]
  );

  await dbQuery(
    `insert into oauth_tokens (user_id, provider, product, access_token_encrypted, refresh_token_encrypted, expires_at)
     values ($1, 'google', 'gmail', $2, $3, now() + ($4 || ' seconds')::interval)
     on conflict (user_id, provider, product)
     do update set
       access_token_encrypted = excluded.access_token_encrypted,
       refresh_token_encrypted = excluded.refresh_token_encrypted,
       expires_at = excluded.expires_at,
       updated_at = now()`,
    [
      input.userId,
      encryptSecret(input.accessToken),
      encryptSecret(input.refreshToken),
      String(input.expiresIn)
    ]
  );
}

export async function disconnectGoogleIntegration(userId: string) {
  await dbQuery(
    `update integrations set connected = false, updated_at = now()
     where user_id = $1 and provider = 'google' and product = 'gmail'`,
    [userId]
  );

  await dbQuery(
    `delete from oauth_tokens where user_id = $1 and provider = 'google' and product = 'gmail'`,
    [userId]
  );
}

async function refreshGoogleAccessToken(userId: string, refreshToken: string) {
  const env = getServerEnv();
  const body = new URLSearchParams({
    client_id: env.GOOGLE_OAUTH_CLIENT_ID,
    client_secret: env.GOOGLE_OAUTH_CLIENT_SECRET,
    refresh_token: refreshToken,
    grant_type: "refresh_token"
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });

  const payload = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };

  if (!response.ok || !payload.access_token) {
    throw new Error(payload.error_description || payload.error || "Unable to refresh Google access token.");
  }

  await dbQuery(
    `update oauth_tokens
     set access_token_encrypted = $2,
         expires_at = now() + ($3 || ' seconds')::interval,
         updated_at = now()
     where user_id = $1 and provider = 'google' and product = 'gmail'`,
    [userId, encryptSecret(payload.access_token), String(payload.expires_in ?? 3600)]
  );

  return payload.access_token;
}

export async function getGoogleIntegration(userId: string) {
  const result = await dbQuery<StoredIntegration>(
    `select i.id as integration_id,
            t.access_token_encrypted,
            t.refresh_token_encrypted,
            t.expires_at,
            i.scopes,
            i.send_scope_enabled
     from integrations i
     join oauth_tokens t on t.user_id = i.user_id and t.provider = i.provider and t.product = i.product
     where i.user_id = $1 and i.provider = 'google' and i.product = 'gmail' and i.connected = true`,
    [userId]
  );

  return result.rows[0] ?? null;
}

export async function getGoogleAccessToken(userId: string) {
  const integration = await getGoogleIntegration(userId);
  if (!integration) {
    throw new Error("Google Gmail integration is not connected.");
  }

  const refreshToken = decryptSecret(integration.refresh_token_encrypted);
  const expiresAt = new Date(integration.expires_at).getTime();

  if (expiresAt <= Date.now() + 60_000) {
    return {
      accessToken: await refreshGoogleAccessToken(userId, refreshToken),
      scopes: integration.scopes,
      sendScopeEnabled: integration.send_scope_enabled
    };
  }

  return {
    accessToken: decryptSecret(integration.access_token_encrypted),
    scopes: integration.scopes,
    sendScopeEnabled: integration.send_scope_enabled
  };
}

export async function gmailListUnread(accessToken: string, maxResults = 10) {
  return gmailFetch<{ messages?: Array<{ id: string; threadId: string }> }>(
    accessToken,
    `/messages?q=is:unread&maxResults=${maxResults}`
  );
}

export async function gmailSearch(accessToken: string, query: string, maxResults = 10) {
  return gmailFetch<{ messages?: Array<{ id: string; threadId: string }> }>(
    accessToken,
    `/messages?q=${encodeURIComponent(query)}&maxResults=${maxResults}`
  );
}

export async function gmailGetMessage(accessToken: string, messageId: string) {
  return gmailFetch<{
    id: string;
    snippet: string;
    payload?: { headers?: Array<{ name: string; value: string }> };
  }>(accessToken, `/messages/${messageId}?format=metadata`);
}

export async function gmailCreateDraft(accessToken: string, rawMessage: string) {
  return gmailFetch<{ id: string; message?: { id: string } }>(accessToken, "/drafts", {
    method: "POST",
    body: JSON.stringify({
      message: { raw: Buffer.from(rawMessage).toString("base64url") }
    })
  });
}

export async function gmailModifyMessage(
  accessToken: string,
  messageId: string,
  input: { addLabelIds?: string[]; removeLabelIds?: string[] }
) {
  return gmailFetch<{ id: string }>(accessToken, `/messages/${messageId}/modify`, {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function gmailSendMessage(accessToken: string, rawMessage: string) {
  return gmailFetch<{ id: string }>(accessToken, "/messages/send", {
    method: "POST",
    body: JSON.stringify({ raw: Buffer.from(rawMessage).toString("base64url") })
  });
}
