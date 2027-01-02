import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { listConnections } from "../../src/features/agents/connections";
import { connectToDatabase, disconnectFromDatabase } from "../../src/shared/db/mongoose";
import {
  approve, authorizeRequest, baseUrl, codeForm, connect, getCode, mcp, mcpUrl, postToken, refused, register,
  REDIRECT, succeed, type Json, type Tokens,
} from "./agent-client";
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
  type Owner,
} from "./store-fixtures";

const PHOTO = "https://example.com/shirt.jpg";

let owner: Owner;
let other: Owner;

before(async () => {
  owner = await createOwner("Agent Owner A");
  other = await createOwner("Agent Owner B");
});

after(disconnectFromDatabase);

async function collection(name: string) {
  return (await connectToDatabase()).connection.collection(name);
}

function refresh(clientId: string, refreshToken: string): Promise<Response> {
  return postToken({ grant_type: "refresh_token", client_id: clientId, refresh_token: refreshToken });
}

async function errorOf(response: Response): Promise<string> {
  assert.equal(response.status, 400);
  return ((await response.json()) as { error: string }).error;
}

const listMessage = { jsonrpc: "2.0", id: 1, method: "tools/list" };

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
  await (await collection("agent_codes")).updateMany({ userId: owner.id }, { $set: { expiresAt: new Date(0) } });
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
    "add_category", "add_product", "add_products", "add_store_page", "apply_design", "change_design", "create_landing_page",
    "create_store", "delete_category", "delete_design_draft", "delete_landing_page", "delete_product", "delete_store_page",
    "get_design", "get_design_guide", "get_landing_page", "get_photo_upload_link", "get_sales_summary", "get_store",
    "link_landing_page", "list_categories", "list_design_drafts", "list_landing_pages", "list_orders", "list_page_templates",
    "list_products", "list_store_pages", "order_categories", "publish_landing_page", "remove_logo", "save_design_draft",
    "save_photos_from_links", "set_logo", "suggest_looks", "undo_landing_page", "update_category", "update_landing_page",
    "update_order_status", "update_page_end", "update_pixels", "update_product", "update_products", "update_seo", "update_store",
    "update_store_page",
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

  const shipping = { by_governorate: true, prices: { cairo: 40.5, aswan: null }, free_from: 900, delivery_days: "2-4" };
  const shipped = await succeed(token, "update_store", { shipping });
  assert.deepEqual(shipped.store.shipping, shipping);
  // Only what is sent changes.
  const changed = await succeed(token, "update_store", { shipping: { prices: { giza: 30 }, free_from: null } });
  assert.deepEqual(changed.store.shipping, { ...shipping, prices: { ...shipping.prices, giza: 30 }, free_from: null });
  await succeed(token, "update_store", { shipping: { by_governorate: false } });
  assert.ok((published.store.url as string).startsWith("http"));

  const ordered = await postOrder(published.store.slug, orderBody([{ productId, quantity: 2 }], 55_100));
  assert.equal(ordered.status, 201, await ordered.clone().text());

  const looks = await succeed(token, "suggest_looks", { product_photo_plain: true });
  assert.equal(looks.suggestions.length, 3);
  assert.equal(looks.warning, undefined);
  // The test photo cannot be opened, so nothing may be claimed about it.
  assert.ok(looks.suggestions.every(({ reason }: { reason: string }) => !/plain background/.test(reason)));

  const store = await succeed(token, "get_store");
  assert.deepEqual([store.product_count, store.new_order_count, store.plan.state], [1, 1, "trial"]);
  assert.ok(!JSON.stringify(store).includes(owner.id));

  const { orders } = await succeed(token, "list_orders", { status: "new" });
  assert.deepEqual([orders[0].total, orders[0].items[0].unit_price], [551, 250.5]);
  const { customer, number } = orders[0];
  const find = async (search: string) => ((await succeed(token, "list_orders", { search })).orders as Json[]).map((order) => order.number);
  assert.deepEqual(await find(`#${number}`), [number]);
  assert.deepEqual(await find((customer.name as string).slice(0, 3).toLowerCase()), [number]);
  assert.deepEqual(await find((customer.phone as string).replace("+20", "0")), [number]);
  assert.deepEqual([await find(".*"), await find("nobody")], [[], []]);

  const sales = await succeed(token, "get_sales_summary", { days: 7 });
  assert.deepEqual([sales.orders_by_status.new, sales.ordered_value, sales.delivered_value], [1, 551, 0]);
  assert.deepEqual(sales.best_products, [{ product_id: productId, name: "Shirt", quantity: 2, value: 501 }]);

  await refused(token, "update_order_status", { order_id: orders[0].id, status: "delivered" }, /cannot move/);
  await succeed(token, "update_order_status", { order_id: orders[0].id, status: "cancelled" });
  assert.equal((await readProduct(owner, productId)).stock, 8);
  assert.deepEqual((await succeed(token, "list_orders", { status: "new" })).orders, []);
  const cancelled = await succeed(token, "get_sales_summary");
  assert.deepEqual([cancelled.orders_by_status.cancelled, cancelled.ordered_value, cancelled.best_products], [1, 0, []]);

  const upload = await succeed(token, "get_photo_upload_link", { content_type: "image/webp", size_bytes: 1000 });
  assert.match(upload.upload_url, /X-Amz-Signature/);
  assert.match(upload.public_url, /\/products\/.+\.webp$/);

  // The server never opens an address inside its own network.
  const { photos } = await succeed(token, "save_photos_from_links", { links: [`${baseUrl()}/icon.svg`, "photo.jpg"] });
  assert.deepEqual(photos.map((photo: Json) => photo.saved), [false, false]);
  assert.match(photos[0].reason, /could not be opened/);
  assert.match(photos[1].reason, /not a web address/);
  await refused(token, "set_logo", { link: "http://169.254.169.254/logo.png" }, /could not be opened/);
  assert.equal((await succeed(token, "remove_logo")).store.logo_url, null);

  await refused(token, "delete_product", { product_id: productId }, /product_name/);
  await refused(token, "delete_product", { product_id: productId, product_name: "Hat" }, /nothing was deleted/);
  await succeed(token, "delete_product", { product_id: productId, product_name: "Shirt" });
  assert.deepEqual((await succeed(token, "list_products")).products, []);
});

test("AI-9: many products are added and changed in one step; a bad one does not stop the others", async () => {
  const { access_token: token } = await connect(owner);
  const item = (name: string, price: number) => ({ name, price, stock: 3, photos: [PHOTO] });

  const added = await succeed(token, "add_products", { products: [item("Cup", 100), item("Bowl", 1.234), item("Plate", 90.5)] });
  assert.deepEqual(added.added.map((product: Json) => [product.name, product.price]), [["Cup", 100], ["Plate", 90.5]]);
  assert.deepEqual(added.failed.map((failure: Json) => [failure.position, failure.name_or_id]), [[2, "Bowl"]]);
  assert.match(added.failed[0].reason, /price/);
  await refused(token, "add_products", { products: Array.from({ length: 51 }, () => item("Cup", 1)) }, /Invalid/);
  await refused(token, "add_products", { products: [] }, /Invalid/);

  const [cup, plate] = added.added.map((product: Json) => product.id as string);
  const changed = await succeed(token, "update_products", {
    products: [{ product_id: cup, price: 120, stock: 7 }, { product_id: "missing", price: 1 }, { product_id: plate, active: false }],
  });
  assert.deepEqual(changed.changed.map((product: Json) => [product.price, product.stock, product.active]), [[120, 7, true], [90.5, 3, false]]);
  assert.match(changed.failed[0].reason, /not found/i);
  assert.equal((await readProduct(owner, cup)).price, 12_000);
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
  await refused(token, "delete_product", { product_id: product.id, product_name: product.name }, /not found/i);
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
