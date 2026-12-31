import assert from "node:assert/strict";
import { test } from "node:test";
import { renameKeys, toCamelCase, toMinorUnits, toMoney, toSnakeCase } from "../../src/features/agents/mcp/convert";
import { decodeHeaderValue, handleMcpMessage, type McpServer } from "../../src/features/agents/mcp/protocol";

const server: McpServer = {
  info: { name: "test", title: "Test", version: "1" },
  instructions: "Do things.",
  tools: [{ name: "echo" }],
  callTool: async (name, args) =>
    name === "echo" ? { content: [{ type: "text", text: JSON.stringify(args) }] } : null,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;
type Reply = { id?: unknown; result?: Json; error?: { code: number; data?: Json } };

async function send(message: unknown, headers: Record<string, string> = {}) {
  const body = typeof message === "string" ? message : JSON.stringify(message);
  const response = await handleMcpMessage(server, new Headers(headers), body);
  const text = await response.text();
  return { status: response.status, body: (text ? JSON.parse(text) : null) as Reply };
}

function modern(method: string, params: Record<string, unknown> = {}, version = "2026-07-28") {
  const _meta = {
    "io.modelcontextprotocol/protocolVersion": version,
    "io.modelcontextprotocol/clientCapabilities": {},
  };
  const headers: Record<string, string> = { "MCP-Protocol-Version": version, "Mcp-Method": method };

  if (typeof params.name === "string") {
    headers["Mcp-Name"] = params.name;
  }

  return { message: { jsonrpc: "2.0", id: 1, method, params: { ...params, _meta } }, headers };
}

test("AI-7: bad JSON, batches and non JSON-RPC are refused; notifications get no body", async () => {
  assert.equal((await send("{")).body.error?.code, -32700);
  for (const message of [[], {}, { jsonrpc: "2.0", id: null, method: "ping" }, "1"]) {
    const reply = await send(message);
    assert.equal(reply.status, 400);
    assert.equal(reply.body.error?.code, -32600);
  }

  const notification = await send({ jsonrpc: "2.0", method: "notifications/initialized" });
  assert.equal(notification.status, 202);
  assert.equal(notification.body, null);
});

test("AI-7: legacy clients initialize, ping, list and call", async () => {
  const request = (method: string, params?: object) => send({ jsonrpc: "2.0", id: 7, method, params });
  const version = async (protocolVersion: string) =>
    (await request("initialize", { protocolVersion })).body.result?.protocolVersion;

  assert.equal(await version("2025-03-26"), "2025-03-26");
  assert.equal(await version("1999-01-01"), "2025-11-25");
  assert.deepEqual((await request("ping")).body.result, {});
  assert.deepEqual((await request("tools/list")).body.result, { tools: [{ name: "echo" }] });
  assert.equal((await request("tools/call", { name: "echo", arguments: { a: 1 } })).body.result?.content[0].text, '{"a":1}');
  assert.equal((await request("tools/call", { name: "nope" })).body.error?.code, -32602);

  const unknown = await request("nope");
  assert.equal(unknown.status, 200);
  assert.equal(unknown.body.error?.code, -32601);
});

test("AI-7: modern results are marked complete and lists can be cached", async () => {
  for (const method of ["server/discover", "tools/list"]) {
    const { message, headers } = modern(method);
    const { result } = (await send(message, headers)).body;
    assert.equal(result?.resultType, "complete", method);
    assert.equal(result?.ttlMs, 300_000);
    assert.equal(result?.cacheScope, "public");
    assert.equal(result?._meta["io.modelcontextprotocol/serverInfo"].name, "test");
  }

  const call = modern("tools/call", { name: "echo", arguments: {} });
  const encoded = { ...call.headers, "Mcp-Name": `=?base64?${Buffer.from("echo").toString("base64")}?=` };
  assert.equal((await send(call.message, encoded)).body.result?.resultType, "complete");
});

test("AI-7: modern requests with wrong headers, version or method are refused", async () => {
  const call = modern("tools/call", { name: "echo" });

  for (const name of ["MCP-Protocol-Version", "Mcp-Method", "Mcp-Name"]) {
    for (const headers of [{ ...call.headers, [name]: "other" }, Object.fromEntries(Object.entries(call.headers).filter(([key]) => key !== name))]) {
      const reply = await send(call.message, headers);
      assert.equal(reply.status, 400, name);
      assert.equal(reply.body.error?.code, -32020);
    }
  }

  const old = modern("tools/list", {}, "2030-01-01");
  const unsupported = await send(old.message, old.headers);
  assert.equal(unsupported.status, 400);
  assert.equal(unsupported.body.error?.code, -32022);
  assert.equal(unsupported.body.error?.data?.requested, "2030-01-01");
  assert.ok(unsupported.body.error?.data?.supported.includes("2025-06-18"));

  const bare = modern("tools/list");
  const noCapabilities = { ...bare.message, params: { _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28" } } };
  assert.equal((await send(noCapabilities, bare.headers)).body.error?.code, -32602);

  const noVersion = await send({ jsonrpc: "2.0", id: 1, method: "tools/list" }, bare.headers);
  assert.equal(noVersion.status, 400);
  assert.equal(noVersion.body.error?.code, -32602);

  const missing = modern("ping");
  const unknown = await send(missing.message, missing.headers);
  assert.equal(unknown.status, 404);
  assert.equal(unknown.body.error?.code, -32601);
});

test("AI-7: base64 header values are decoded", () => {
  assert.equal(decodeHeaderValue("=?base64?2YXYqtis2LE=?="), "متجر");
  assert.equal(decodeHeaderValue("plain"), "plain");
});

test("AI-5: tools speak normal prices and the store keeps minor units", () => {
  assert.equal(toMinorUnits(250.5, "EGP"), 25_050);
  assert.equal(toMinorUnits(1.234, "KWD"), 1234);
  for (const value of [-1, 1.234, 1e-7, 1e21, 0.1 + 0.2, NaN, Infinity]) {
    assert.equal(toMinorUnits(value, "EGP"), null, String(value));
  }
  assert.equal(toMoney(25_050, "EGP"), 250.5);
  assert.equal(toMoney(1500, "KWD"), 1.5);
});

test("AI-5: field names go between camelCase and snake_case", () => {
  assert.equal(toSnakeCase("deliveryFee"), "delivery_fee");
  assert.deepEqual(renameKeys({ cover_url: null, name: "a" }, toCamelCase), { coverUrl: null, name: "a" });
});
