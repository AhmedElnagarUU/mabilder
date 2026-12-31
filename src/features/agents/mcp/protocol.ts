const MODERN_VERSION = "2026-07-28";
const LEGACY_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];
const SUPPORTED_VERSIONS = [MODERN_VERSION, ...LEGACY_VERSIONS];
const META_PREFIX = "io.modelcontextprotocol/";
const LIST_TTL_MS = 300_000;

const PARSE_ERROR = -32700;
const INVALID_REQUEST = -32600;
const METHOD_NOT_FOUND = -32601;
const INVALID_PARAMS = -32602;
const HEADER_MISMATCH = -32020;
const UNSUPPORTED_VERSION = -32022;

export type ToolResult = {
  content: { type: "text"; text: string }[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
};

export type McpServer = {
  info: { name: string; title: string; version: string };
  instructions: string;
  tools: object[];
  // null means there is no such tool.
  callTool(name: string, args: unknown): Promise<ToolResult | null>;
};

type Id = string | number;
type Params = Record<string, unknown>;
type Message = { id?: Id; method: string; params: Params };
type Failure = { code: number; message: string; data?: unknown };
type Outcome = { result: object } | { error: Failure; status?: number };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function errorResponse(id: Id | null, error: Failure, status = 200): Response {
  return Response.json({ jsonrpc: "2.0", id, error }, { status });
}

function toResponse(id: Id, outcome: Outcome): Response {
  return "error" in outcome
    ? errorResponse(id, outcome.error, outcome.status)
    : Response.json({ jsonrpc: "2.0", id, result: outcome.result });
}

function isMessage(value: unknown): value is { jsonrpc: "2.0"; id?: Id; method: string; params?: Params } {
  if (!isObject(value) || value.jsonrpc !== "2.0" || typeof value.method !== "string") {
    return false;
  }

  const idIsValid = !("id" in value) || typeof value.id === "string" || typeof value.id === "number";
  return idIsValid && (value.params === undefined || isObject(value.params));
}

export function decodeHeaderValue(value: string): string {
  const encoded = /^=\?base64\?(.*)\?=$/.exec(value);
  return encoded ? Buffer.from(encoded[1], "base64").toString("utf8") : value;
}

function headerMatches(headers: Headers, name: string, expected: unknown): boolean {
  const value = headers.get(name);
  return value !== null && decodeHeaderValue(value) === expected;
}

function findHeaderMismatch(headers: Headers, message: Message, version: unknown): string | null {
  const expected: [string, unknown][] = [
    ["MCP-Protocol-Version", version],
    ["Mcp-Method", message.method],
    ...(message.method === "tools/call" ? [["Mcp-Name", message.params.name] as [string, unknown]] : []),
  ];

  return expected.find(([name, value]) => !headerMatches(headers, name, value))?.[0] ?? null;
}

function checkModernRequest(headers: Headers, message: Message, meta: Params): Outcome | null {
  const version = meta[`${META_PREFIX}protocolVersion`];
  const mismatch = findHeaderMismatch(headers, message, version);

  if (mismatch) {
    const error = { code: HEADER_MISMATCH, message: `Header ${mismatch} is missing or differs from the body.` };
    return { error, status: 400 };
  }

  if (!isObject(meta[`${META_PREFIX}clientCapabilities`])) {
    return { error: { code: INVALID_PARAMS, message: "clientCapabilities must be an object." }, status: 400 };
  }

  if (version !== MODERN_VERSION) {
    const data = { supported: SUPPORTED_VERSIONS, requested: version };
    return { error: { code: UNSUPPORTED_VERSION, message: "Unsupported protocol version.", data }, status: 400 };
  }

  return null;
}

async function callTool(server: McpServer, params: Params): Promise<Outcome> {
  const { name, arguments: args = {} } = params;
  const result = typeof name === "string" ? await server.callTool(name, args) : null;

  return result ? { result } : { error: { code: INVALID_PARAMS, message: "Unknown tool." } };
}

function completeResult(server: McpServer, result: object): object {
  return { ...result, resultType: "complete", _meta: { [`${META_PREFIX}serverInfo`]: server.info } };
}

async function runModern(server: McpServer, message: Message): Promise<Outcome> {
  const cache = { ttlMs: LIST_TTL_MS, cacheScope: "public" };

  if (message.method === "server/discover") {
    const { instructions } = server;
    const found = { supportedVersions: SUPPORTED_VERSIONS, capabilities: { tools: {} }, instructions };
    return { result: completeResult(server, { ...found, ...cache }) };
  }

  if (message.method === "tools/list") {
    return { result: completeResult(server, { tools: server.tools, ...cache }) };
  }

  if (message.method === "tools/call") {
    const outcome = await callTool(server, message.params);
    return "result" in outcome ? { result: completeResult(server, outcome.result) } : outcome;
  }

  return { error: { code: METHOD_NOT_FOUND, message: "Method not found." }, status: 404 };
}

function initialize(server: McpServer, params: Params): Outcome {
  const asked = String(params.protocolVersion);
  const protocolVersion = LEGACY_VERSIONS.includes(asked) ? asked : LEGACY_VERSIONS[0];
  const { info: serverInfo, instructions } = server;

  return { result: { protocolVersion, capabilities: { tools: {} }, serverInfo, instructions } };
}

async function runLegacy(server: McpServer, message: Message): Promise<Outcome> {
  switch (message.method) {
    case "initialize":
      return initialize(server, message.params);
    case "ping":
      return { result: {} };
    case "tools/list":
      return { result: { tools: server.tools } };
    case "tools/call":
      return callTool(server, message.params);
    default:
      return { error: { code: METHOD_NOT_FOUND, message: "Method not found." } };
  }
}

async function runRequest(server: McpServer, headers: Headers, message: Message): Promise<Outcome> {
  const meta = isObject(message.params._meta) ? message.params._meta : {};

  if (meta[`${META_PREFIX}protocolVersion`] !== undefined) {
    return checkModernRequest(headers, message, meta) ?? runModern(server, message);
  }

  if (headers.get("MCP-Protocol-Version") === MODERN_VERSION) {
    const error = { code: INVALID_PARAMS, message: "The protocol version is missing from _meta." };
    return { error, status: 400 };
  }

  return runLegacy(server, message);
}

export async function handleMcpMessage(server: McpServer, headers: Headers, body: string): Promise<Response> {
  let parsed: unknown;

  try {
    parsed = JSON.parse(body);
  } catch {
    return errorResponse(null, { code: PARSE_ERROR, message: "Parse error." }, 400);
  }

  if (!isMessage(parsed)) {
    return errorResponse(null, { code: INVALID_REQUEST, message: "Invalid request." }, 400);
  }

  const { id, method, params = {} } = parsed;

  if (id === undefined) {
    return new Response(null, { status: 202 });
  }

  return toResponse(id, await runRequest(server, headers, { id, method, params }));
}
