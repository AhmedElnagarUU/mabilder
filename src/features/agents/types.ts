import { z } from "zod";

export type AgentConnection = {
  id: string;
  clientName: string;
  createdAt: string;
  lastUsedAt: string | null;
};

export const DEFAULT_CLIENT_NAME = "AI agent";
const MAX_CLIENT_NAME = 100;
const MAX_REDIRECT_URIS = 10;

// Control and text-direction characters could disguise the name shown on the consent page.
function cleanClientName(value: string): string {
  const cleaned = value.replace(/[\p{Cc}\u200e\u200f\u2028-\u202e\u2066-\u2069]/gu, "").trim();
  return cleaned.slice(0, MAX_CLIENT_NAME).trim() || DEFAULT_CLIENT_NAME;
}

export const registerClientSchema = z.object({
  client_name: z.string().max(1000).default("").transform(cleanClientName),
  redirect_uris: z.array(z.string().max(2000)).min(1).max(MAX_REDIRECT_URIS),
});

export const authorizeRequestSchema = z.object({
  response_type: z.literal("code"),
  client_id: z.string().min(1).max(100),
  redirect_uri: z.string().min(1).max(2000),
  code_challenge: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  code_challenge_method: z.literal("S256"),
  state: z.string().max(2000).optional(),
  resource: z.string().max(2000).optional(),
});

export const approveSchema = z.object({
  request: z.record(z.string(), z.string()),
  allow: z.boolean(),
});

export const codeGrantSchema = z.object({
  code: z.string().min(1).max(200),
  redirect_uri: z.string().min(1).max(2000),
  client_id: z.string().min(1).max(100),
  code_verifier: z.string().regex(/^[A-Za-z0-9._~-]{43,128}$/),
});

export const refreshGrantSchema = z.object({
  refresh_token: z.string().min(1).max(200),
  client_id: z.string().min(1).max(100),
});

export type RegisterClientInput = z.infer<typeof registerClientSchema>;
export type AuthorizeRequest = z.infer<typeof authorizeRequestSchema>;
export type CodeGrant = z.infer<typeof codeGrantSchema>;
export type RefreshGrant = z.infer<typeof refreshGrantSchema>;
