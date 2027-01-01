import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { listActions } from "../../src/features/agents/actions/service";
import { MAX_PAGES, pageTemplates, pageThemes } from "../../src/features/landing-pages/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { connect, refused, succeed, type Json } from "./agent-client";
import { request } from "./client";
import { addProduct, createOwner, createStore, publish, readProduct, visitorAddress, type Owner } from "./store-fixtures";

const PHOTO = "https://example.com/cup.jpg";
const WHATSAPP = "01001234567";
const product = { name: "Copper Cup", description: "Made of copper.", price: 250.5, old_price: 300, stock: 5, photos: [PHOTO] };
const own = { product, currency: "EGP", whatsapp: WHATSAPP, delivery_fee: 50 };
const draft = (name: string) => ({ template: "quick-offer", locale: "en", name });

// Has no store at all.
let solo: Owner;
let soloToken: string;
// Has a published store with one product.
let seller: Owner;
let sellerToken: string;
let productId: string;

before(async () => {
  solo = await createOwner("Agent Pages Solo");
  soloToken = (await connect(solo)).access_token;
  seller = await createOwner("Agent Pages Seller");
  await createStore(seller);
  productId = (await addProduct(seller)).id;
  await publish(seller);
  sellerToken = (await connect(seller)).access_token;
});

after(disconnectFromDatabase);

// An agent may make 60 changes in a minute, so the long tests have a seller of their own.
async function newSeller(name: string): Promise<{ id: string; token: string }> {
  const owner = await createOwner(name);
  return { id: owner.id, token: (await connect(owner)).access_token };
}

async function makePage(token: string, name: string, extra: Record<string, unknown> = own): Promise<Json> {
  return (await succeed(token, "create_landing_page", { ...draft(name), ...extra })).page;
}

async function removePage(token: string, page: Json): Promise<void> {
  await succeed(token, "delete_landing_page", { page_id: page.id, page_name: page.name });
}

async function change(token: string, page: Json, changes: Record<string, unknown>): Promise<Json> {
  return (await succeed(token, "update_landing_page", { page_id: page.id, version: page.version, ...changes })).page;
}

async function goOnline(token: string, page: Json): Promise<Json> {
  const approved = { page_id: page.id, version: page.version, published: true, seller_approved: true };
  return (await succeed(token, "publish_landing_page", approved)).page;
}

async function makeOnline(token: string, name: string, extra: Record<string, unknown> = own): Promise<Json> {
  const page = await change(token, await makePage(token, name, extra), { sections: [{ type: "hero", headline: `${name} headline` }] });
  return goOnline(token, page);
}

const visit = (page: Json) => request(`/offer/${page.slug}`);

async function opens(page: Json, step: string): Promise<string> {
  const response = await visit(page);
  assert.equal(response.status, 200, step);
  return response.text();
}

function postPageOrder(page: Json, quantity: number, expectedTotal: number): Promise<Response> {
  return request(`/api/public/pages/${page.slug}/orders`, {
    method: "POST",
    headers: { "x-forwarded-for": visitorAddress() },
    body: {
      requestId: randomUUID(),
      customer: { name: "Sara Ali", phone: WHATSAPP, city: "Cairo", address: "12 Tahrir Street" },
      size: null,
      quantity,
      expectedTotal,
      website: "",
    },
  });
}

const section = (page: Json, type: string): Json => page.sections.find((part: Json) => part.type === type);

test("LP: the agent sees the templates, themes, parts and limits", async () => {
  const { templates, themes, parts, page_limit } = await succeed(soloToken, "list_page_templates");

  assert.deepEqual(templates.map((entry: Json) => entry.template), [...pageTemplates]);
  assert.deepEqual([themes, page_limit], [[...pageThemes], MAX_PAGES]);
  assert.ok(templates.every((entry: Json) => entry.best_for && themes.includes(entry.default_theme) && entry.parts[0] === "hero"));
  assert.equal(parts.find((part: Json) => part.type === "hero").fields.headline.maxLength, 90);
  await refused(soloToken, "list_page_templates", { page: 1 }, /Invalid arguments/);
});

test("LP: a seller without a store makes, previews and publishes a page through the agent", async () => {
  await refused(soloToken, "create_landing_page", { ...draft("Cup"), template: "casino" }, /template/);
  await refused(soloToken, "create_landing_page", { ...draft("Cup"), product }, /currency/);
  await refused(soloToken, "create_landing_page", { ...draft("Cup"), ...own, product_id: "x" }, /product_id/);
  await refused(soloToken, "create_landing_page", { ...draft("Cup"), ...own, product: { ...product, price: 1.234 } }, /price/);
  await refused(soloToken, "create_landing_page", { ...draft("Cup"), ...own, product: { ...product, old_price: 100 } }, /old_price/);
  await refused(soloToken, "create_landing_page", { ...draft("Cup"), ...own, whatsapp: "call me" }, /whatsapp/);
  await refused(soloToken, "create_landing_page", { ...draft("Cup"), product_id: productId }, /store|Product not found/i);
  // A refused page is not left behind.
  assert.deepEqual(await succeed(soloToken, "list_landing_pages"), { pages: [], used: 0, limit: MAX_PAGES });

  const created = await succeed(soloToken, "create_landing_page", { ...draft("Copper Cup Page"), ...own });
  assert.match(created.next_step, /preview_url/);
  const page = created.page as Json;
  assert.deepEqual([page.published, page.linked, page.product_id], [false, false, null]);
  assert.deepEqual([page.product.price, page.product.old_price, page.currency, page.delivery_fee], [250.5, 300, "EGP", 50]);
  assert.equal(page.whatsapp, "+201001234567");
  assert.deepEqual(section(page, "reviews")?.items ?? [], []);

  assert.equal((await visit(page)).status, 404);
  assert.equal((await request(new URL(page.preview_url).pathname)).status, 200);
  const { pages, used } = await succeed(soloToken, "list_landing_pages");
  assert.deepEqual([pages[0].id, pages[0].name, used], [page.id, "Copper Cup Page", 1]);
  assert.ok(!JSON.stringify(await succeed(soloToken, "get_landing_page", { page_id: page.id })).includes(solo.id));

  const written = await change(soloToken, page, { sections: [{ type: "hero", headline: "Copper cups by hand" }] });
  const ask = { page_id: page.id, version: written.version, published: true };
  await refused(soloToken, "publish_landing_page", ask, /seller_approved/);
  await refused(soloToken, "publish_landing_page", { ...ask, seller_approved: false }, /seller_approved/);
  assert.equal((await visit(page)).status, 404);

  const online = await goOnline(soloToken, written);
  assert.deepEqual([online.published, online.missing], [true, []]);
  assert.match(await opens(online, "publish"), /Copper cups by hand/);

  const off = (await succeed(soloToken, "publish_landing_page", { page_id: page.id, version: online.version, published: false })).page;
  assert.equal(off.published, false);
  assert.equal((await visit(off)).status, 404);
  await removePage(soloToken, off);
});

test("LP: a page with missing parts is not published, and the agent is told what to ask for", async () => {
  const page = await makePage(soloToken, "Empty Page", {});
  assert.ok(["product_name", "price", "photo", "whatsapp"].every((part) => page.missing.includes(part)), String(page.missing));

  const ask = { page_id: page.id, version: page.version, published: true, seller_approved: true };
  await refused(soloToken, "publish_landing_page", ask, /a price.*photo.*WhatsApp number/);
  assert.equal((await succeed(soloToken, "get_landing_page", { page_id: page.id })).page.published, false);
  await removePage(soloToken, page);
});

test("LP: each change keeps the rest of the page, and the page still opens", async () => {
  const { token } = await newSeller("Agent Pages Changes");
  let page = await makeOnline(token, "Changing Cup");
  const before = page;

  const steps: [string, Record<string, unknown>, (changed: Json) => void][] = [
    ["name", { name: "Changed Cup" }, (changed) => assert.deepEqual([changed.name, changed.slug], ["Changed Cup", before.slug])],
    ["hero badge", { sections: [{ type: "hero", badge: "Hand made" }] }, (changed) => {
      assert.deepEqual([section(changed, "hero").badge, section(changed, "hero").headline], ["Hand made", "Changing Cup headline"]);
      assert.equal(changed.sections.length, before.sections.length);
    }],
    ["faq", { sections: [{ type: "faq", title: "Questions", items: [{ question: "Is it <b>heavy</b>?", answer: "No." }] }] }, (changed) =>
      assert.equal(section(changed, "faq").items[0].answer, "No.")],
    ["price", { product: { price: 200 } }, (changed) => assert.deepEqual([changed.product.price, changed.product.stock], [200, 5])],
    ["fee", { delivery_fee: 30, show_whatsapp: false }, (changed) => assert.deepEqual([changed.delivery_fee, changed.show_whatsapp], [30, false])],
    ["currency", { currency: "KWD", product: { price: 9.125, old_price: null } }, (changed) =>
      assert.deepEqual([changed.currency, changed.product.price, changed.delivery_fee], ["KWD", 9.125, 30])],
    ["colors", { theme: "ink", accent: "#1f3d2c" }, (changed) => assert.deepEqual([changed.theme, changed.accent], ["ink", "#1f3d2c"])],
    ["pixel", { pixels: { meta: "123456789012345" } }, (changed) => assert.equal(changed.pixels.meta, "123456789012345")],
    ["second pixel", { pixels: { ga4: "G-ABC1234567" } }, (changed) =>
      assert.deepEqual([changed.pixels.meta, changed.pixels.ga4], ["123456789012345", "G-ABC1234567"])],
    ["template", { template: "story" }, (changed) => {
      assert.deepEqual([changed.template, section(changed, "hero").badge], ["story", "Hand made"]);
      assert.equal(section(changed, "faq").items.length, 1);
    }],
  ];

  for (const [name, changes, check] of steps) {
    page = await change(token, page, changes);
    check(page);
    assert.match(await opens(page, name), /Changing Cup headline/, name);
  }

  const types = page.sections.map((part: Json) => part.type) as string[];
  const order = ["hero", ...types.slice(1).reverse()];
  page = await change(token, page, { order });
  assert.deepEqual(page.sections.map((part: Json) => part.type), order);
  await opens(page, "order");

  const slug = `cup-${randomUUID().slice(0, 8)}`;
  page = await change(token, page, { slug });
  assert.equal(page.slug, slug);
  await opens(page, "slug");

  const wrong = (changes: Record<string, unknown>, pattern: RegExp) =>
    refused(token, "update_landing_page", { page_id: page.id, version: page.version, ...changes }, pattern);
  await wrong({ order: ["hero", "order"] }, /each part/);
  await wrong({ order: [...order].reverse() }, /first part is hero/);
  await wrong({ template: "beauty", order }, /order/);
  await wrong({ sections: [{ type: "video" }] }, /type/);
  await wrong({ sections: [{ type: "hero", headline: "x".repeat(91) }] }, /hero.*headline/);
  await wrong({ sections: [{ type: "reviews", items: [{ name: "Sara", text: "Good", rating: 9 }] }] }, /reviews.*rating/);
  await wrong({ sections: [{ type: "order", hidden: true }] }, /order/);
  await wrong({ html: "<script>" }, /Invalid arguments/);
  await wrong({ published: false }, /Invalid arguments/);
  await wrong({ pixels: { meta: "<script>" } }, /meta/);
  await wrong({ product: { photos: [] } }, /photo/);
  await refused(token, "update_landing_page", { page_id: page.id, theme: "ink" }, /version/);
  await opens(page, "refused changes");
  await removePage(token, page);
});

test("LP: an old version never overwrites newer work", async () => {
  const page = await makePage(soloToken, "Version Cup");
  const newer = await change(soloToken, page, { theme: "sky" });
  assert.ok(newer.version > page.version);

  const old = { page_id: page.id, version: page.version };
  await refused(soloToken, "update_landing_page", { ...old, theme: "rose" }, /get_landing_page again/);
  await refused(soloToken, "publish_landing_page", { ...old, published: true, seller_approved: true }, /get_landing_page again/);
  assert.equal((await succeed(soloToken, "get_landing_page", { page_id: page.id })).page.theme, "sky");
  await removePage(soloToken, newer);
});

test("LP: a page linked to the store takes its product and settings from there", async () => {
  await refused(sellerToken, "create_landing_page", { ...draft("Shirt"), product_id: "0".repeat(24) }, /Product not found/);
  const page = await makeOnline(sellerToken, "Shirt Page", { product_id: productId });
  assert.deepEqual([page.linked, page.product_id, page.product.name, page.product.price], [true, productId, "Linen Shirt", 250]);
  const ids = { page_id: page.id, version: page.version };
  await refused(sellerToken, "update_landing_page", { ...ids, product: { price: 1 } }, /update_product/);
  await refused(sellerToken, "link_landing_page", { ...ids, linked: true }, /product_id/);

  await succeed(sellerToken, "update_product", { product_id: productId, price: 260 });
  assert.equal((await succeed(sellerToken, "get_landing_page", { page_id: page.id })).page.product.price, 260);
  await opens(page, "price in the store");

  const alone = (await succeed(sellerToken, "link_landing_page", { ...ids, linked: false })).page;
  assert.deepEqual([alone.linked, alone.product_id, alone.product.name, alone.product.price], [false, null, "Linen Shirt", 260]);
  await opens(alone, "unlink");

  const changed = await change(sellerToken, alone, { product: { price: 240 } });
  assert.equal((await readProduct(seller, productId)).price, 26_000);
  const again = { page_id: page.id, version: changed.version, linked: true, product_id: productId };
  const linked = (await succeed(sellerToken, "link_landing_page", again)).page;
  assert.deepEqual([linked.linked, linked.product.price], [true, 260]);
  await opens(linked, "link");
  await removePage(sellerToken, linked);
});

test("LP: nobody reaches another seller's page", async () => {
  const page = await makeOnline(sellerToken, "Private Page", { product_id: productId });
  const ids = { page_id: page.id, version: page.version };

  await refused(soloToken, "get_landing_page", { page_id: page.id }, /not found/);
  await refused(soloToken, "update_landing_page", { ...ids, theme: "ink" }, /not found/);
  await refused(soloToken, "link_landing_page", { ...ids, linked: false }, /not found/);
  await refused(soloToken, "publish_landing_page", { ...ids, published: false }, /not found/);
  await refused(soloToken, "delete_landing_page", { page_id: page.id, page_name: page.name }, /not found/);
  await refused(soloToken, "get_landing_page", { page_id: "missing" }, /not found/);
  const { pages } = await succeed(soloToken, "list_landing_pages");
  assert.ok(!pages.some((other: Json) => other.id === page.id));
  await opens(page, "another seller");
  await removePage(sellerToken, page);
});

test("LP: a page is deleted only with its exact name, and the seller sees it in the list", async () => {
  const { id, token } = await newSeller("Agent Pages Delete");
  const page = await makeOnline(token, "Deleted Cup");
  await refused(token, "delete_landing_page", { page_id: page.id }, /page_name/);
  await refused(token, "delete_landing_page", { page_id: page.id, page_name: "Another" }, /nothing was deleted/);
  await opens(page, "wrong name");

  const answer = await succeed(token, "delete_landing_page", { page_id: page.id, page_name: "Deleted Cup" });
  assert.deepEqual(answer, { deleted: true, page_id: page.id, name: "Deleted Cup" });
  assert.equal((await visit(page)).status, 404);
  await refused(token, "get_landing_page", { page_id: page.id }, /not found/);

  const [deleted, wrongName, , publishing] = await listActions(id);
  assert.deepEqual([deleted.tool, deleted.subject, deleted.outcome], ["delete_landing_page", "Deleted Cup", "done"]);
  assert.deepEqual([wrongName.subject, wrongName.outcome], ["Another", "refused"]);
  assert.deepEqual([publishing.tool, publishing.subject], ["publish_landing_page", "Deleted Cup"]);
});

test("LP: a seller has at most 5 pages, and drafts count", async () => {
  const { token } = await newSeller("Agent Pages Full");
  const pages: Json[] = [];

  for (let number = 1; number <= MAX_PAGES; number += 1) {
    pages.push(await makePage(token, `Page ${number}`, {}));
  }

  await refused(token, "create_landing_page", draft("Page 6"), /already has 5/);
  const { used, limit } = await succeed(token, "list_landing_pages");
  assert.deepEqual([used, limit], [MAX_PAGES, MAX_PAGES]);

  await removePage(token, pages[0]);
  await makePage(token, "Page 6", {});
});

test("LP: an order from a page carries the page's name, with and without a store", async () => {
  const { token } = await newSeller("Agent Pages Orders");
  assert.deepEqual((await succeed(token, "list_orders")).orders, []);
  const page = await makeOnline(token, "Order Cup");
  const response = await postPageOrder(page, 2, 55_100);
  assert.ok(response.ok, await response.clone().text());

  const { orders } = await succeed(token, "list_orders", { status: "new" });
  assert.equal(orders.length, 1);
  assert.deepEqual([orders[0].landing_page, orders[0].total, orders[0].currency], ["Order Cup", 551, "EGP"]);
  const sold = (await succeed(token, "get_landing_page", { page_id: page.id })).page;
  assert.equal(sold.product.stock, 3);
  // A sale does not change the version, and a new price does not put the sold items back.
  assert.equal((await change(token, page, { product: { price: 260 } })).product.stock, 3);

  const moved = await succeed(token, "update_order_status", { order_id: orders[0].id, status: "confirmed" });
  assert.deepEqual([moved.order.status, moved.order.landing_page], ["confirmed", "Order Cup"]);
  await refused(sellerToken, "update_order_status", { order_id: orders[0].id, status: "shipped" }, /not found/);
  await succeed(token, "update_order_status", { order_id: orders[0].id, status: "cancelled" });
  assert.equal((await succeed(token, "get_landing_page", { page_id: page.id })).page.product.stock, 5);
  await opens(page, "after an order");

  await removePage(token, page);
  assert.equal((await succeed(token, "list_orders")).orders[0].landing_page, "Order Cup");

  const linked = await makeOnline(sellerToken, "Linked Order Page", { product_id: productId });
  const total = Math.round((linked.product.price + linked.delivery_fee) * 100);
  const fromStorePage = await postPageOrder(linked, 1, total);
  assert.ok(fromStorePage.ok, await fromStorePage.clone().text());
  const labels = (await succeed(sellerToken, "list_orders")).orders.map((order: Json) => order.landing_page);
  assert.deepEqual(labels, ["Linked Order Page"]);
  await removePage(sellerToken, linked);
});
