import { databaseErrorResponse } from "../../../shared/db/errors";
import { appUrl, mcpUrl } from "../urls";

export const noStoreHeaders = { "Cache-Control": "no-store" };

export function oauthError(error: string, description: string, status = 400): Response {
  return Response.json({ error, error_description: description }, { status, headers: noStoreHeaders });
}

export function oauthFailure(error: unknown): Response {
  const unavailable = databaseErrorResponse(error);

  if (unavailable) {
    return unavailable;
  }

  console.error(error);
  return oauthError("server_error", "Something went wrong.", 500);
}

export function unauthorizedMcpResponse(tokenSent: boolean): Response {
  const metadata = `${appUrl()}/.well-known/oauth-protected-resource/api/mcp`;
  const invalid = tokenSent ? ', error="invalid_token"' : "";

  return Response.json(
    { error: "invalid_token", error_description: "Sign in again to connect this agent." },
    { status: 401, headers: { "WWW-Authenticate": `Bearer resource_metadata="${metadata}"${invalid}` } },
  );
}

export function protectedResourceMetadata() {
  return {
    resource: mcpUrl(),
    authorization_servers: [appUrl()],
    bearer_methods_supported: ["header"],
    resource_name: "BOCHKE",
  };
}

export function authorizationServerMetadata() {
  return {
    issuer: appUrl(),
    authorization_endpoint: `${appUrl()}/connect`,
    token_endpoint: `${appUrl()}/api/oauth/token`,
    registration_endpoint: `${appUrl()}/api/oauth/register`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    authorization_response_iss_parameter_supported: true,
  };
}
