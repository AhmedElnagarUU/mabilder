import { readLimitedText } from "../read-body";
import { codeGrantSchema, refreshGrantSchema, registerClientSchema } from "../types";
import { noStoreHeaders, oauthError } from "./responses";
import { exchangeCode, isMcpResource, refreshTokens, registerClient, type TokenResult } from "./service";

const MAX_BODY_BYTES = 16 * 1024;

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function handleRegistration(request: Request): Promise<Response> {
  const text = await readLimitedText(request, MAX_BODY_BYTES);
  const parsed = registerClientSchema.safeParse(text === null ? null : parseJson(text));

  if (!parsed.success) {
    return oauthError("invalid_client_metadata", "Send a JSON object with 1 to 10 redirect_uris.");
  }

  const client = await registerClient(parsed.data);

  if (!client) {
    return oauthError("invalid_redirect_uri", "A redirect address is not allowed.");
  }

  return Response.json(
    {
      client_id: client.clientId,
      client_id_issued_at: Math.floor(Date.now() / 1000),
      client_name: client.name,
      redirect_uris: client.redirectUris,
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
    },
    { status: 201, headers: noStoreHeaders },
  );
}

// null when the body is too large or a parameter is repeated.
async function readForm(request: Request): Promise<Record<string, string> | null> {
  const text = await readLimitedText(request, MAX_BODY_BYTES);

  if (text === null) {
    return null;
  }

  const entries = [...new URLSearchParams(text)];
  const unique = new Set(entries.map(([name]) => name)).size === entries.length;

  return unique ? Object.fromEntries(entries) : null;
}

function tokenResponse(result: TokenResult): Response {
  if (!result.ok) {
    return oauthError(result.error, "The code, token or client is not valid. Connect the agent again.");
  }

  const { accessToken, refreshToken, expiresIn } = result.tokens;

  return Response.json(
    { access_token: accessToken, token_type: "Bearer", expires_in: expiresIn, refresh_token: refreshToken },
    { headers: noStoreHeaders },
  );
}

const invalidTokenRequest = () => oauthError("invalid_request", "A parameter is missing or not valid.");

export async function handleTokenRequest(request: Request): Promise<Response> {
  const form = await readForm(request);

  if (!form?.grant_type) {
    return invalidTokenRequest();
  }

  if (form.grant_type !== "authorization_code" && form.grant_type !== "refresh_token") {
    return oauthError("unsupported_grant_type", "Use authorization_code or refresh_token.");
  }

  if (!isMcpResource(form.resource)) {
    return oauthError("invalid_target", "Unknown resource.");
  }

  if (form.grant_type === "authorization_code") {
    const grant = codeGrantSchema.safeParse(form);
    return grant.success ? tokenResponse(await exchangeCode(grant.data)) : invalidTokenRequest();
  }

  const grant = refreshGrantSchema.safeParse(form);
  return grant.success ? tokenResponse(await refreshTokens(grant.data)) : invalidTokenRequest();
}
