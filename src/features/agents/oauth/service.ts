import { randomUUID } from "node:crypto";
import { isAccessEnded } from "../../auth/inactive";
import { authorizeRequestSchema, type CodeGrant, type RefreshGrant, type RegisterClientInput } from "../types";
import { appUrl, mcpUrl } from "../urls";
import { addToRedirectUri, isAllowedRedirectUri, matchesRegisteredUri, returnHost } from "./redirect-uri";
import {
  deleteReusedConnection,
  findClient,
  findRefreshOwner,
  findUserByAccessHash,
  insertClient,
  insertCode,
  insertConnection,
  keepClient,
  markUsed,
  rotateConnection,
  takeCode,
  type TokenFields,
} from "./repository";
import { createSecret, hashSecret } from "./secrets";

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const UNAPPROVED_CLIENT_MS = 7 * DAY_MS;
const CODE_MS = 5 * MINUTE_MS;
const ACCESS_SECONDS = 60 * 60;
const REFRESH_MS = 60 * DAY_MS;
const REUSE_GRACE_MS = MINUTE_MS;
const LAST_USED_STEP_MS = MINUTE_MS;

export type RegisteredClient = { clientId: string; name: string; redirectUris: string[] };

export type CheckedRequest =
  | { ok: true; clientName: string; returnHost: string; request: Record<string, string> }
  | { ok: false };

export type Tokens = { accessToken: string; refreshToken: string; expiresIn: number };

export type TokenResult =
  | { ok: true; tokens: Tokens }
  | { ok: false; error: "invalid_client" | "invalid_grant" };

const invalidGrant = { ok: false, error: "invalid_grant" } as const;
const invalidClient = { ok: false, error: "invalid_client" } as const;

export function isMcpResource(resource: string | undefined): boolean {
  return resource === undefined || resource.replace(/\/$/, "") === mcpUrl();
}

export async function registerClient(input: RegisterClientInput): Promise<RegisteredClient | null> {
  if (!input.redirect_uris.every(isAllowedRedirectUri)) {
    return null;
  }

  const client = { clientId: randomUUID(), name: input.client_name, redirectUris: input.redirect_uris };
  await insertClient({ ...client, expiresAt: new Date(Date.now() + UNAPPROVED_CLIENT_MS) });

  return client;
}

// A repeated parameter arrives as an array, which the schema refuses; unknown ones are dropped.
function parseAuthorizeQuery(query: Record<string, string | string[] | undefined>) {
  const repeated = Object.values(query).some(Array.isArray);
  const parsed = authorizeRequestSchema.safeParse(query);

  return !repeated && parsed.success && isMcpResource(parsed.data.resource) ? parsed.data : null;
}

export async function checkAuthorizeRequest(
  query: Record<string, string | string[] | undefined>,
): Promise<CheckedRequest> {
  const request = parseAuthorizeQuery(query);
  const client = request ? await findClient(request.client_id) : null;

  if (!request || !client || !matchesRegisteredUri(request.redirect_uri, client.redirectUris)) {
    return { ok: false };
  }

  return {
    ok: true,
    clientName: client.name,
    returnHost: returnHost(request.redirect_uri),
    request: Object.fromEntries(Object.entries(request).filter(([, value]) => value !== undefined)),
  };
}

async function issueCode(
  userId: string,
  clientName: string,
  request: Record<string, string>,
): Promise<string> {
  const code = createSecret();

  await insertCode({
    codeHash: hashSecret(code),
    clientId: request.client_id,
    clientName,
    userId,
    redirectUri: request.redirect_uri,
    codeChallenge: request.code_challenge,
    expiresAt: new Date(Date.now() + CODE_MS),
  });
  await keepClient(request.client_id);

  return code;
}

// The address to send the browser back to, or null when the request is not valid.
export async function answerAuthorizeRequest(
  userId: string,
  query: Record<string, string>,
  allow: boolean,
): Promise<string | null> {
  const checked = await checkAuthorizeRequest(query);

  if (!checked.ok) {
    return null;
  }

  const { request, clientName } = checked;
  const answer = allow
    ? { code: await issueCode(userId, clientName, request) }
    : { error: "access_denied" };

  return addToRedirectUri(request.redirect_uri, { ...answer, state: request.state, iss: appUrl() });
}

function createTokens(): { tokens: Tokens; fields: TokenFields } {
  const accessToken = createSecret();
  const refreshToken = createSecret();

  return {
    tokens: { accessToken, refreshToken, expiresIn: ACCESS_SECONDS },
    fields: {
      accessHash: hashSecret(accessToken),
      accessExpiresAt: new Date(Date.now() + ACCESS_SECONDS * 1000),
      refreshHash: hashSecret(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_MS),
    },
  };
}

export async function exchangeCode(grant: CodeGrant): Promise<TokenResult> {
  if (!(await findClient(grant.client_id))) {
    return invalidClient;
  }

  const code = await takeCode({
    codeHash: hashSecret(grant.code),
    clientId: grant.client_id,
    redirectUri: grant.redirect_uri,
    codeChallenge: hashSecret(grant.code_verifier),
  });

  if (!code || (await isAccessEnded(code.userId, code.createdAt))) {
    return invalidGrant;
  }

  const { tokens, fields } = createTokens();
  await insertConnection({
    ...fields,
    userId: code.userId,
    clientId: code.clientId,
    clientName: code.clientName,
  });

  return { ok: true, tokens };
}

export async function refreshTokens(grant: RefreshGrant): Promise<TokenResult> {
  const oldHash = hashSecret(grant.refresh_token);
  const owner = await findRefreshOwner(oldHash, grant.client_id);

  if (owner && (await isAccessEnded(owner.userId, owner.createdAt))) {
    return invalidGrant;
  }

  const { tokens, fields } = createTokens();

  if (owner && (await rotateConnection(oldHash, grant.client_id, fields))) {
    return { ok: true, tokens };
  }

  // A rotated token used again later was probably stolen; right after, it is more likely a retry.
  await deleteReusedConnection(oldHash, new Date(Date.now() - REUSE_GRACE_MS));
  return invalidGrant;
}

export async function findUserByToken(accessToken: string): Promise<string | null> {
  const connection = await findUserByAccessHash(hashSecret(accessToken));

  if (!connection || (await isAccessEnded(connection.userId, connection.createdAt))) {
    return null;
  }

  await markUsed(connection.id, new Date(Date.now() - LAST_USED_STEP_MS));
  return connection.userId;
}
