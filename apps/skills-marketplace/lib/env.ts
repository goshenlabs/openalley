import { z } from "zod";

const serverSchema = z.object({
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL."),
  ENCRYPTION_SECRET: z.string().min(32, "ENCRYPTION_SECRET must be at least 32 characters."),
  GOOGLE_OAUTH_CLIENT_ID: z.string().min(1),
  GOOGLE_OAUTH_CLIENT_SECRET: z.string().min(1),
  GOOGLE_OAUTH_REDIRECT_URI: z.string().url("GOOGLE_OAUTH_REDIRECT_URI must be a valid URL."),
  BASE_SEPOLIA_RPC_URL: z.string().url("BASE_SEPOLIA_RPC_URL must be a valid URL."),
  NEXT_PUBLIC_MARKETPLACE_ADDRESS: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  NEXT_PUBLIC_APP_URL: z.string().url("NEXT_PUBLIC_APP_URL must be a valid URL."),
  CRON_SECRET: z.string().min(16),
  PINATA_JWT: z.string().min(1),
  DB_SSL_INSECURE: z.enum(["true", "false"]).optional().default("false"),
  GMAIL_MANAGER_ONCHAIN_SKILL_ID: z.string().regex(/^\d+$/)
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Missing or invalid environment configuration: ${message}`);
  }

  cached = parsed.data;
  return cached;
}

export function getOptionalWalletConnectProjectId() {
  return process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;
}
