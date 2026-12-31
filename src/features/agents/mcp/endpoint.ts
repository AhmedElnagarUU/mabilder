import { unauthorizedMcpResponse } from "../oauth/responses";
import { findUserByToken } from "../oauth/service";
import { readLimitedText } from "../read-body";
import { appUrl } from "../urls";
import { handleMcpMessage } from "./protocol";
import { storeServer } from "./tools";

const MAX_BODY_BYTES = 256 * 1024;
const MAX_TOKEN_LENGTH = 200;

function isForeignOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin !== new URL(appUrl()).origin;
}

// Only the header counts: cookies and the query are never read.
function readBearerToken(request: Request): string | null {
  return /^Bearer +(\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;
}

export async function handleMcpRequest(request: Request): Promise<Response> {
  if (isForeignOrigin(request)) {
    return Response.json({ error: "Origin not allowed." }, { status: 403 });
  }

  const token = readBearerToken(request);
  const userId = token && token.length <= MAX_TOKEN_LENGTH ? await findUserByToken(token) : null;

  if (!userId) {
    return unauthorizedMcpResponse(token !== null);
  }

  const body = await readLimitedText(request, MAX_BODY_BYTES);

  if (body === null) {
    const error = { code: -32600, message: "The message is too large." };
    return Response.json({ jsonrpc: "2.0", id: null, error }, { status: 413 });
  }

  return handleMcpMessage(storeServer(userId), request.headers, body);
}
