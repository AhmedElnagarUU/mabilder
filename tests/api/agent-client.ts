// An agent for the API tests: connects through OAuth like a real one and calls the MCP tools.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { request } from "./client";
import { visitorAddress, type Owner } from "./store-fixtures";

export const REDIRECT = "http://127.0.0.1:4567/callback";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Json = Record<string, any>;
export type Tokens = { access_token: string; refresh_token: string; expires_in: number; token_type: string };
export type ToolReply = { isError?: boolean; content: { text: string }[]; structuredContent?: Json };

export const baseUrl = () => process.env.API_BASE_URL as string;
export const mcpUrl = () => `${baseUrl()}/api/mcp`;

export async function register(redirectUris: string[] = [REDIRECT]): Promise<string> {
  const response = await request("/api/oauth/register", {
    method: "POST",
    body: { client_name: "Test Agent", redirect_uris: redirectUris, token_endpoint_auth_method: "client_secret_post" },
    headers: { "x-forwarded-for": visitorAddress() },
  });
  assert.equal(response.status, 201, await response.clone().text());
  const body = (await response.json()) as { client_id: string; token_endpoint_auth_method: string };
  assert.equal(body.token_endpoint_auth_method, "none");
  return body.client_id;
}

export function authorizeRequest(clientId: string, verifier: string, overrides: Record<string, string> = {}) {
  return {
    response_type: "code",
    client_id: clientId,
    redirect_uri: REDIRECT,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    state: "st-1",
    resource: mcpUrl(),
    ...overrides,
  };
}

export function approve(user: Owner, body: unknown): Promise<Response> {
  return request("/api/agents/approve", { method: "POST", cookie: user.cookie, body });
}

export async function getCode(user: Owner, clientId: string) {
  const verifier = randomBytes(32).toString("base64url");
  const response = await approve(user, { request: authorizeRequest(clientId, verifier), allow: true });
  assert.equal(response.status, 200, await response.clone().text());
  const redirect = new URL(((await response.json()) as { redirectTo: string }).redirectTo);
  assert.equal(redirect.searchParams.get("state"), "st-1");
  assert.equal(redirect.searchParams.get("iss"), baseUrl());
  return { code: redirect.searchParams.get("code") as string, verifier };
}

export function postToken(form: Record<string, string>): Promise<Response> {
  return fetch(`${baseUrl()}/api/oauth/token`, { method: "POST", body: new URLSearchParams(form) });
}

export function codeForm(clientId: string, code: string, verifier: string) {
  return { grant_type: "authorization_code", client_id: clientId, redirect_uri: REDIRECT, code, code_verifier: verifier };
}

export async function connect(user: Owner): Promise<Tokens & { clientId: string }> {
  const clientId = await register();
  const { code, verifier } = await getCode(user, clientId);
  const response = await postToken(codeForm(clientId, code, verifier));
  assert.equal(response.status, 200, await response.clone().text());
  assert.equal(response.headers.get("cache-control"), "no-store");
  return { ...((await response.json()) as Tokens), clientId };
}

export function mcp(token: string | null, message: unknown, headers: Record<string, string> = {}) {
  const authorization: Record<string, string> = token ? { authorization: `Bearer ${token}` } : {};
  return request("/api/mcp", { method: "POST", body: message, headers: { ...authorization, ...headers } });
}

export async function call(token: string, name: string, args: Record<string, unknown> = {}): Promise<ToolReply> {
  const response = await mcp(token, { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name, arguments: args } });
  assert.equal(response.status, 200, await response.clone().text());
  return ((await response.json()) as { result: ToolReply }).result;
}

export async function succeed(token: string, name: string, args: Record<string, unknown> = {}) {
  const reply = await call(token, name, args);
  assert.ok(!reply.isError, `${name}: ${reply.content[0].text}`);
  return reply.structuredContent as Json;
}

export async function refused(token: string, name: string, args: Record<string, unknown>, pattern: RegExp) {
  const reply = await call(token, name, args);
  assert.ok(reply.isError, `${name} was not refused`);
  assert.match(reply.content[0].text, pattern);
}
