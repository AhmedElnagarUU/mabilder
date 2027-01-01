import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { AgentActionModel } from "../../src/features/agents/actions/model";
import { listActions } from "../../src/features/agents/actions/service";
import { ACTIONS_PER_MINUTE } from "../../src/features/agents/actions/types";
import { connectToDatabase, disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { connect, refused, succeed } from "./agent-client";
import { request } from "./client";
import { addProduct, createOwner, createStore, publish, type Owner } from "./store-fixtures";

const PHOTO = "https://example.com/shirt.jpg";

let owner: Owner;
let token: string;
let slug: string;

before(async () => {
  owner = await createOwner("Agent Actions");
  slug = (await createStore(owner)).slug;
  await addProduct(owner);
  await publish(owner);
  token = (await connect(owner)).access_token;
});

after(disconnectFromDatabase);

test("AI-10: the store still opens after each change an agent can make to it", async () => {
  const product = (await succeed(token, "add_product", { name: "Agent Cup", price: 20, stock: 4, photos: [PHOTO] })).product.id;
  const draft = await succeed(token, "change_design", { note: "Darker accent", design: { palette: { accent: "#1f3d2c" } } });

  const changes: [string, Record<string, unknown>][] = [
    ["update_store", { headline: "Made <b>by</b> hand", show_whatsapp: false }],
    ["update_product", { product_id: product, old_price: 30 }],
    ["update_seo", { title: "Cups \"and\" shirts", description: null }],
    ["update_pixels", { meta: "123456789012345", tiktok: null }],
    ["apply_design", { draft_id: draft.draft_id, seller_approved: true }],
    ["remove_logo", {}],
  ];

  for (const [name, args] of changes) {
    await succeed(token, name, args);
    const home = await request(`/store/${slug}`);
    const page = await request(`/store/${slug}/p/${product}`);

    assert.deepEqual([home.status, page.status], [200, 200], name);
    assert.match(await home.text(), /Agent Cup/, name);
  }

  const { seo } = await succeed(token, "update_seo", { title: null });
  assert.equal(seo.title, "");
  await refused(token, "update_pixels", { meta: "<script>" }, /pixels|meta/);
  assert.equal((await succeed(token, "update_pixels", { meta: null })).pixels.meta, null);
  assert.ok((await succeed(token, "list_design_drafts")).drafts.length >= 1);
});

test("AI-10: the seller sees each change, done or refused, and nobody else's", async () => {
  const other = await createOwner("Agent Actions Other");
  const otherToken = (await connect(other)).access_token;
  await refused(otherToken, "add_product", { name: "Hat", price: 5, stock: 1, photos: [PHOTO] }, /create_store/);
  await succeed(otherToken, "get_store");

  const [only, ...rest] = await listActions(other.id);
  assert.deepEqual([rest.length, only.tool, only.subject, only.outcome], [0, "add_product", "Hat", "refused"]);
  assert.match(only.reason, /create_store/);

  await succeed(token, "add_products", { products: [{ name: "A", price: 5, stock: 1, photos: [PHOTO] }, { name: "B", price: 1.234, stock: 1, photos: [PHOTO] }] });
  const [latest] = await listActions(owner.id);
  assert.deepEqual([latest.tool, latest.outcome, latest.reason], ["add_products", "partly", ""]);

  const page = await (await request("/en/shop/agents", { cookie: owner.cookie })).text();
  assert.match(page, /Add products/);
  assert.match(page, /Agent Cup/);
  assert.ok(!page.includes("Hat"));
});

test("AI-10: an agent that repeats itself is stopped for a minute, but may still read", async () => {
  const busy = await createOwner("Agent Busy");
  const busyToken = (await connect(busy)).access_token;
  await connectToDatabase();
  const action = { userId: busy.id, tool: "update_store", outcome: "done" };
  await AgentActionModel.insertMany(Array.from({ length: ACTIONS_PER_MINUTE }, () => action));

  await refused(busyToken, "add_product", { name: "Hat", price: 5, stock: 1, photos: [PHOTO] }, /Too many changes/);
  await succeed(busyToken, "get_store");

  await AgentActionModel.updateMany({ userId: busy.id }, { createdAt: new Date(Date.now() - 2 * 60_000) });
  await refused(busyToken, "add_product", { name: "Hat", price: 5, stock: 1, photos: [PHOTO] }, /create_store/);
});
