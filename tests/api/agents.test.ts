import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { after, before, test } from "node:test";
import { listConnections } from "../../src/features/agents/connections";
import { connectToDatabase, disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import {
  addProduct,
  createOwner,
  createStore,
  listOrders,
  orderBody,
  postOrder,
  publish,
  readProduct,
  updateUser,
  visitorAddress,
  type Owner,
} from "./store-fixtures";

const REDIRECT = "http://127.0.0.1:4567/callback";
const PHOTO = "https://example.com/shirt.jpg";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;
type Tokens = { access_token: string; refresh_token: string; expires_in: number; token_type: string };
type ToolReply = { isError?: boolean; content: { text: string }[]; structuredContent?: Json };

let owner: Owner;
let other: Owner;

before(async () => {
  owner = await createOwner("Agent Owner A");
  other = await createOwner("Agent Owner B");
});

after(disconnectFromDatabase);

const baseUrl = () => process.env.API_BASE_URL as string;
const mcpUrl = () => `${baseUrl()}/api/mcp`;

async function collection(name: string) {
  return (await connectToDatabase()).connection.collection(name);
}

async function register(redirectUris: string[] = [REDIRECT]): Promise<string> {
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

function authorizeRequest(clientId: string, verifier: string, overrides: Record<string, string> = {}) {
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

function approve(user: Owner, body: unknown): Promise<Response> {
  return request("/api/agents/approve", { method: "POST", cookie: user.cookie, body });
}

async function getCode(user: Owner, clientId: string) {
  const verifier = randomBytes(32).toString("base64url");
  const response = await approve(user, { request: authorizeRequest(clientId, verifier), allow: true });
  assert.equal(response.status, 200, await response.clone().text());
  const redirect = new URL(((await response.json()) as { redirectTo: string }).redirectTo);
  assert.equal(redirect.searchParams.get("state"), "st-1");
  assert.equal(redirect.searchParams.get("iss"), baseUrl());
  return { code: redirect.searchParams.get("code") as string, verifier };
}

function postToken(form: Record<string, string>): Promise<Response> {
  return fetch(`${baseUrl()}/api/oauth/token`, { method: "POST", body: new URLSearchParams(form) });
}

function codeForm(clientId: string, code: string, verifier: string) {
  return { grant_type: "authorization_code", client_id: clientId, redirect_uri: REDIRECT, code, code_verifier: verifier };
}

function refresh(clientId: string, refreshToken: string): Promise<Response> {
  return postToken({ grant_type: "refresh_token", client_id: clientId, refresh_token: refreshToken });
}

async function errorOf(response: Response): Promise<string> {
  assert.equal(response.status, 400);
  return ((await response.json()) as { error: string }).error;
}

async function connect(user: Owner): Promise<Tokens & { clientId: string }> {
  const clientId = await register();
  const { code, verifier } = await getCode(user, clientId);
  const response = await postToken(codeForm(clientId, code, verifier));
  assert.equal(response.status, 200, await response.clone().text());
  assert.equal(response.headers.get("cache-control"), "no-store");
  return { ...((await response.json()) as Tokens), clientId };
}

function mcp(token: string | null, message: unknown, headers: Record<string, string> = {}) {
  const authorization: Record<string, string> = token ? { authorization: `Bearer ${token}` } : {};
  return request("/api/mcp", { method: "POST", body: message, headers: { ...authorization, ...headers } });
}

const listMessage = { jsonrpc: "2.0", id: 1, method: "tools/list" };

async function call(token: string, name: string, args: Record<string, unknown> = {}): Promise<ToolReply> {
  const response = await mcp(token, { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name, arguments: args } });
  assert.equal(response.status, 200, await response.clone().text());
  return ((await response.json()) as { result: ToolReply }).result;
}

async function succeed(token: string, name: string, args: Record<string, unknown> = {}) {
  const reply = await call(token, name, args);
  assert.ok(!reply.isError, `${name}: ${reply.content[0].text}`);
  return reply.structuredContent as Json;
}

async function refused(token: string, name: string, args: Record<string, unknown>, pattern: RegExp) {
  const reply = await call(token, name, args);
  assert.ok(reply.isError, `${name} was not refused`);
  assert.match(reply.content[0].text, pattern);
}

test("AI-1: the discovery documents name the endpoints", async () => {
  for (const path of ["", "/api/mcp"]) {
    const body = await (await request(`/.well-known/oauth-protected-resource${path}`)).json();
    assert.equal(body.resource, mcpUrl());
    assert.deepEqual(body.authorization_servers, [baseUrl()]);
  }

  const server = await (await request("/.well-known/oauth-authorization-server")).json();
  assert.equal(server.issuer, baseUrl());
  assert.equal(server.authorization_endpoint, `${baseUrl()}/connect`);
  assert.equal(server.token_endpoint, `${baseUrl()}/api/oauth/token`);
  assert.equal(server.registration_endpoint, `${baseUrl()}/api/oauth/register`);
});

test("AI-1: bad redirect addresses and bad registrations are refused", async () => {
  const send = (body: unknown) => request("/api/oauth/register", { method: "POST", body });

  assert.equal(await errorOf(await send({ redirect_uris: ["javascript:alert(1)"] })), "invalid_redirect_uri");
  assert.equal(await errorOf(await send({ redirect_uris: [] })), "invalid_client_metadata");
  assert.equal(await errorOf(await send({ redirect_uris: [REDIRECT], filler: "a".repeat(20_000) })), "invalid_client_metadata");
});

test("AI-2: approving needs a session and a valid request; refusing sends access_denied", async () => {
  const clientId = await register();
  const good = authorizeRequest(clientId, "v".repeat(43));

  assert.equal((await request("/api/agents/approve", { method: "POST", body: { request: good, allow: true } })).status, 401);

  const invalid: Record<string, string>[] = [
    { client_id: "unknown" },
    { redirect_uri: "https://evil.example/cb" },
    { redirect_uri: "javascript:alert(1)" },
    { code_challenge_method: "plain" },
    { response_type: "token" },
    { resource: "https://evil.example/api/mcp" },
  ];

  for (const overrides of invalid) {
    const response = await approve(owner, { request: { ...good, ...overrides }, allow: true });
    assert.equal(response.status, 400, JSON.stringify(overrides));
    assert.equal(((await response.json()) as { code: string }).code, "invalid_request");
  }

  const denied = await approve(owner, { request: good, allow: false });
  const redirect = new URL(((await denied.json()) as { redirectTo: string }).redirectTo);
  assert.equal(redirect.searchParams.get("error"), "access_denied");
  assert.equal(redirect.searchParams.get("code"), null);
});

test("AI-3: a code works once, only for its client, address and verifier", async () => {
  const clientId = await register();
  const stranger = await register();
  const { code, verifier } = await getCode(owner, clientId);
  const form = codeForm(clientId, code, verifier);

  assert.equal(await errorOf(await postToken({ ...form, client_id: stranger })), "invalid_grant");
  assert.equal(await errorOf(await postToken({ ...form, code_verifier: "w".repeat(43) })), "invalid_grant");
  assert.equal(await errorOf(await postToken({ ...form, redirect_uri: "http://127.0.0.1:1/callback" })), "invalid_grant");
  assert.equal(await errorOf(await postToken({ ...form, client_id: "unknown" })), "invalid_client");
  assert.equal(await errorOf(await postToken({ ...form, resource: "https://evil.example" })), "invalid_target");
  assert.equal(await errorOf(await postToken({ ...form, grant_type: "password" })), "unsupported_grant_type");

  assert.equal((await postToken(form)).status, 200);
  assert.equal(await errorOf(await postToken(form)), "invalid_grant");

  const late = await getCode(owner, clientId);
  await (await collection("agent_codes")).updateMany({}, { $set: { expiresAt: new Date(0) } });
  assert.equal(await errorOf(await postToken(codeForm(clientId, late.code, late.verifier))), "invalid_grant");
});

test("AI-4: refreshing rotates both tokens; an old token used later ends the connection", async () => {
  const first = await connect(owner);
  const response = await refresh(first.clientId, first.refresh_token);
  assert.equal(response.status, 200);
  const second = (await response.json()) as Tokens;
  assert.notEqual(second.refresh_token, first.refresh_token);

  assert.equal((await mcp(first.access_token, listMessage)).status, 401);
  assert.equal((await mcp(second.access_token, listMessage)).status, 200);

  // Right after the rotation it is only refused.
  assert.equal(await errorOf(await refresh(first.clientId, first.refresh_token)), "invalid_grant");
  assert.equal((await mcp(second.access_token, listMessage)).status, 200);

  await (await collection("agent_connections")).updateMany(
    { userId: owner.id, refreshedAt: { $ne: null } },
    { $set: { refreshedAt: new Date(Date.now() - 2 * 60_000) } },
  );
  assert.equal(await errorOf(await refresh(first.clientId, first.refresh_token)), "invalid_grant");
  assert.equal((await mcp(second.access_token, listMessage)).status, 401);
  assert.equal(await errorOf(await refresh(first.clientId, second.refresh_token)), "invalid_grant");
});

test("AI-6: only a valid bearer token opens MCP", async () => {
  const metadata = `Bearer resource_metadata="${baseUrl()}/.well-known/oauth-protected-resource/api/mcp"`;
  const none = await mcp(null, listMessage);
  assert.equal(none.status, 401);
  assert.equal(none.headers.get("www-authenticate"), metadata);

  const bad = await mcp("nope", listMessage);
  assert.equal(bad.headers.get("www-authenticate"), `${metadata}, error="invalid_token"`);

  const cookie = await request("/api/mcp", { method: "POST", cookie: owner.cookie, body: listMessage });
  assert.equal(cookie.status, 401);

  const tokens = await connect(owner);
  assert.equal((await request(`/api/mcp?access_token=${tokens.access_token}`, { method: "POST", body: listMessage })).status, 401);
  assert.equal((await mcp(tokens.access_token, listMessage, { origin: "https://evil.example" })).status, 403);
  assert.equal((await mcp(tokens.access_token, { ...listMessage, filler: "a".repeat(300_000) })).status, 413);

  for (const method of ["GET", "DELETE"]) {
    const response = await request("/api/mcp", { method });
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("allow"), "POST");
  }

  await (await collection("agent_connections")).updateMany(
    { userId: owner.id },
    { $set: { accessExpiresAt: new Date(0) } },
  );
  assert.equal((await mcp(tokens.access_token, listMessage)).status, 401);
});

test("AI-5: an agent runs the store through the tools", async () => {
  const { access_token: token } = await connect(owner);
  const listed = (await (await mcp(token, listMessage)).json()) as { result: { tools: { name: string; inputSchema: Json }[] } };
  assert.deepEqual(listed.result.tools.map((tool) => tool.name).sort(), [
    "add_product",
    "create_store",
    "delete_product",
    "get_photo_upload_link",
    "get_store",
    "list_orders",
    "list_products",
    "update_order_status",
    "update_pixels",
    "update_product",
    "update_seo",
    "update_store",
  ]);
  assert.ok(listed.result.tools.every((tool) => tool.inputSchema.type === "object"));

  assert.equal((await succeed(token, "get_store")).has_store, false);
  await refused(token, "list_products", {}, /create_store/);
  await refused(token, "create_store", { name: "x" }, /Invalid arguments/);
  await succeed(token, "create_store", {
    name: "Agent Shop",
    category: "fashion",
    locale: "en",
    currency: "EGP",
    whatsapp: "01001234567",
    style: "atelier",
  });
  await refused(token, "update_store", { published: true }, /add_product/);
  await refused(token, "add_product", { name: "Shirt", price: 1.234, stock: 1, photos: [PHOTO] }, /price/);
  await refused(token, "add_product", { name: "Shirt", price: 10, stock: 1, photos: [PHOTO], ownerId: "x" }, /Invalid/);

  const added = await succeed(token, "add_product", { name: "Shirt", price: 250.5, old_price: 300, stock: 5, photos: [PHOTO] });
  const productId = added.product.id as string;
  assert.equal((await readProduct(owner, productId)).price, 25_050);

  const updated = await succeed(token, "update_product", { product_id: productId, stock: 8 });
  assert.deepEqual([updated.product.stock, updated.product.price, updated.product.old_price], [8, 250.5, 300]);
  await refused(token, "update_product", { product_id: productId, price: 400 }, /old_price/);

  const published = await succeed(token, "update_store", { published: true, delivery_fee: 50 });
  assert.deepEqual([published.store.published, published.store.delivery_fee], [true, 50]);
  assert.ok((published.store.url as string).startsWith("http"));

  const ordered = await postOrder(published.store.slug, orderBody([{ productId, quantity: 2 }], 55_100));
  assert.equal(ordered.status, 201, await ordered.clone().text());

  const store = await succeed(token, "get_store");
  assert.deepEqual([store.product_count, store.new_order_count, store.plan.state], [1, 1, "trial"]);
  assert.ok(!JSON.stringify(store).includes(owner.id));

  const { orders } = await succeed(token, "list_orders", { status: "new" });
  assert.deepEqual([orders[0].total, orders[0].items[0].unit_price], [551, 250.5]);
  await refused(token, "update_order_status", { order_id: orders[0].id, status: "delivered" }, /cannot move/);
  await succeed(token, "update_order_status", { order_id: orders[0].id, status: "cancelled" });
  assert.equal((await readProduct(owner, productId)).stock, 8);
  assert.deepEqual((await succeed(token, "list_orders", { status: "new" })).orders, []);

  const upload = await succeed(token, "get_photo_upload_link", { content_type: "image/webp", size_bytes: 1000 });
  assert.match(upload.upload_url, /X-Amz-Signature/);
  assert.match(upload.public_url, /\/products\/.+\.webp$/);

  await succeed(token, "delete_product", { product_id: productId });
  assert.deepEqual((await succeed(token, "list_products")).products, []);
});

test("AI-6: one seller's agent cannot reach another's product or order", async () => {
  const theirs = await createStore(other);
  const product = await addProduct(other);
  await publish(other);
  const ordered = await postOrder(theirs.slug, orderBody([{ productId: product.id, quantity: 1 }], product.price));
  assert.equal(ordered.status, 201);
  const [order] = await listOrders(other);

  const { access_token: token } = await connect(owner);
  await refused(token, "update_product", { product_id: product.id, stock: 0 }, /not found/i);
  await refused(token, "delete_product", { product_id: product.id }, /not found/i);
  await refused(token, "update_order_status", { order_id: order.id, status: "cancelled" }, /not found/i);
  assert.equal((await readProduct(other, product.id)).stock, 9);
});

test("AI-4: a seller removes only their own connection, which stops the tokens", async () => {
  const tokens = await connect(owner);
  assert.equal((await mcp(tokens.access_token, listMessage)).status, 200);
  const [connection] = await listConnections(owner.id);
  assert.equal(connection.clientName, "Test Agent");
  assert.ok(connection.lastUsedAt);

  const remove = (cookie?: string) => request(`/api/agents/${connection.id}`, { method: "DELETE", cookie });
  assert.equal((await remove()).status, 401);
  assert.equal((await remove(other.cookie)).status, 404);
  assert.equal((await request("/api/agents/not-an-id", { method: "DELETE", cookie: owner.cookie })).status, 404);
  assert.equal((await remove(owner.cookie)).status, 200);
  assert.equal((await mcp(tokens.access_token, listMessage)).status, 401);
  assert.equal(await errorOf(await refresh(tokens.clientId, tokens.refresh_token)), "invalid_grant");
});

test("AI-6: an ended trial refuses changes; a deactivated account gets nothing", async () => {
  const user = await createOwner("Agent Owner C");
  await createStore(user);
  const tokens = await connect(user);
  await updateUser(user, { $set: { createdAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000) } });

  await refused(tokens.access_token, "add_product", { name: "Hat", price: 5, stock: 1, photos: [PHOTO] }, /trial has ended/);
  assert.equal((await succeed(tokens.access_token, "get_store")).plan.state, "expired");

  const pending = await getCode(user, tokens.clientId);
  await updateUser(user, { $set: { inactive: true } });
  assert.equal((await mcp(tokens.access_token, listMessage)).status, 401);
  assert.equal(await errorOf(await refresh(tokens.clientId, tokens.refresh_token)), "invalid_grant");
  assert.equal(await errorOf(await postToken(codeForm(tokens.clientId, pending.code, pending.verifier))), "invalid_grant");
  assert.equal((await approve(user, { request: {}, allow: true })).status, 403);
});
