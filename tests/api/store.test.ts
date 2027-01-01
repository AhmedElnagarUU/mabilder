import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import {
  addProduct,
  createOwner,
  createStore,
  orderBody,
  patchStore,
  postOrder,
  publish,
  readCode,
  storeBody,
  uniqueName,
  updateUser,
  type Owner,
} from "./store-fixtures";

const DAY_MS = 24 * 60 * 60 * 1000;

let owner: Owner;
let other: Owner;

before(async () => {
  owner = await createOwner("Store Owner A");
  other = await createOwner("Store Owner B");
});

after(disconnectFromDatabase);

async function slugOf(response: Response): Promise<string> {
  return ((await response.json()) as { store: { slug: string } }).store.slug;
}

test("PR-1: the store routes answer 401 when signed out", async () => {
  assert.equal((await request("/api/store")).status, 401);
  assert.equal((await request("/api/store", { method: "POST", body: storeBody() })).status, 401);
  assert.equal((await request("/api/store", { method: "PATCH", body: { name: "X shop" } })).status, 401);
});

test("ST-1: an account has one store, also when two creates run at once", async () => {
  const missing = await request("/api/store", { cookie: owner.cookie });
  assert.equal(missing.status, 404);
  assert.equal(await readCode(missing), "store_not_found");

  const create = () => request("/api/store", { method: "POST", cookie: owner.cookie, body: storeBody() });
  const responses = await Promise.all([create(), create(), create()]);
  assert.deepEqual(responses.map((response) => response.status).sort(), [201, 409, 409]);

  const again = await create();
  assert.equal(again.status, 409);
  assert.equal(await readCode(again), "store_exists");
});

test("ST-2: the slug comes from the name and gets a suffix when taken, short, reserved or not Latin", async () => {
  const name = uniqueName("Cairo Threads");
  const first = await createStore(await createOwner("Slug A"), { name });
  assert.equal(first.slug, name.toLowerCase().replace(/ /g, "-"));

  const second = await createStore(await createOwner("Slug B"), { name });
  assert.match(second.slug, new RegExp(`^${first.slug}-[0-9a-f]{5}$`));

  const short = await createStore(await createOwner("Slug C"), { name: "ab" });
  assert.match(short.slug, /^ab-[0-9a-f]{5}$/);

  const reserved = await createStore(await createOwner("Slug D"), { name: "Shop" });
  assert.match(reserved.slug, /^shop-[0-9a-f]{5}$/);

  const arabic = await createStore(await createOwner("Slug E"), { name: "متجر النيل" });
  assert.equal(arabic.slug, "mtjr-alnil");

  const greek = await createStore(await createOwner("Slug F"), { name: "Νείλος" });
  assert.match(greek.slug, /^store-[0-9a-f]{5}$/);
});

test("ST-2: the owner can change the slug, but not to a reserved, taken or malformed one", async () => {
  const taken = await createStore(other);
  const wanted = uniqueName("own-address").replace(" ", "-");

  const changed = await patchStore(owner, { slug: wanted });
  assert.equal(changed.status, 200);
  assert.equal(await slugOf(changed), wanted);

  const reserved = await patchStore(owner, { slug: "admin" });
  assert.equal(reserved.status, 422);
  assert.equal(await readCode(reserved), "slug_reserved");

  const duplicate = await patchStore(owner, { slug: taken.slug });
  assert.equal(duplicate.status, 409);
  assert.equal(await readCode(duplicate), "slug_taken");

  for (const slug of ["ab", "has space", "a".repeat(41), "under_score"]) {
    assert.equal((await patchStore(owner, { slug })).status, 400, slug);
  }
});

test("ST-3: a draft is 404 to customers and publishing needs a visible product", async () => {
  const merchant = await createOwner("Draft Owner");
  const store = await createStore(merchant);

  const empty = await patchStore(merchant, { published: true });
  assert.equal(empty.status, 409);
  assert.equal(await readCode(empty), "no_products");

  await addProduct(merchant, { active: false });
  assert.equal(await readCode(await patchStore(merchant, { published: true })), "no_products");

  const product = await addProduct(merchant);
  const draftOrder = await postOrder(store.slug, orderBody([{ productId: product.id, quantity: 1 }], product.price));
  assert.equal(draftOrder.status, 404);
  assert.equal(await readCode(draftOrder), "store_not_found");
  const draftPage = await request(`/store/${store.slug}`);
  assert.equal(draftPage.status, 404);
  // The browser draws a 404 page from the texts that come with it.
  const shown = (html: string) => /notFound[\\":{]+title[\\":]+([^\\"]+)/.exec(html)?.[1];
  const draftHtml = await draftPage.text();
  assert.equal(shown(draftHtml), "This store isn't open yet");
  assert.ok(!draftHtml.includes(product.id));
  assert.equal(shown(await (await request("/store/no-such-store")).text()), "Page not found");

  await publish(merchant);
  assert.equal((await request(`/store/${store.slug}`)).status, 200);
});

test("ST-4: a deactivated account's store returns 404 and takes no orders", async () => {
  const merchant = await createOwner("Inactive Store Owner");
  const store = await createStore(merchant);
  const product = await addProduct(merchant);
  await publish(merchant);
  await updateUser(merchant, { $set: { inactive: true } });

  const order = await postOrder(store.slug, orderBody([{ productId: product.id, quantity: 1 }], product.price));
  assert.equal(order.status, 404);
  assert.equal(await readCode(order), "store_not_found");
  assert.equal((await request(`/store/${store.slug}`)).status, 404);
});

test("AC-1: after the trial, store, product and upload writes get 402 while reading stays open", async () => {
  const merchant = await createOwner("Expired Owner");
  await createStore(merchant);
  const product = await addProduct(merchant);
  const newcomer = await createOwner("Expired Without Store");
  const expired = { $set: { createdAt: new Date(Date.now() - 40 * DAY_MS) } };
  await updateUser(merchant, expired);
  await updateUser(newcomer, expired);

  const { cookie } = merchant;
  const writes = [
    request("/api/store", { method: "POST", cookie: newcomer.cookie, body: storeBody() }),
    patchStore(merchant, { name: "Renamed" }),
    request("/api/products", { method: "POST", cookie, body: { name: "x" } }),
    request(`/api/products/${product.id}`, { method: "PUT", cookie, body: { name: "x" } }),
    request(`/api/products/${product.id}`, { method: "DELETE", cookie }),
    request("/api/uploads", { method: "POST", cookie, body: { slotId: "products", contentType: "image/png", size: 10 } }),
  ];

  for (const response of await Promise.all(writes)) {
    assert.equal(response.status, 402);
    assert.equal(await readCode(response), "subscription_required");
  }

  for (const path of ["/api/store", "/api/products", "/api/orders"]) {
    assert.equal((await request(path, { cookie })).status, 200, path);
  }
});

test("PR-1: product photos are uploaded under the owner's own store", async () => {
  const merchant = await createOwner("Upload Owner");
  const body = { slotId: "products", contentType: "image/png", size: 2048 };

  const without = await request("/api/uploads", { method: "POST", cookie: merchant.cookie, body });
  assert.equal(without.status, 200);
  const { publicUrl: pagePhoto } = (await without.json()) as { publicUrl: string };
  // For a landing page. The address is public, so it never holds the owner's id.
  assert.match(new URL(pagePhoto).pathname, /^\/owners\/[0-9a-f]{24}\/products\/[0-9a-f-]{36}\.png$/);
  assert.ok(!pagePhoto.includes(merchant.id));

  const store = await createStore(merchant);
  const granted = await request("/api/uploads", { method: "POST", cookie: merchant.cookie, body });
  assert.equal(granted.status, 200, await granted.clone().text());
  const { publicUrl } = (await granted.json()) as { publicUrl: string };
  assert.match(new URL(publicUrl).pathname, new RegExp(`^/stores/${store.id}/products/[0-9a-f-]{36}\\.png$`));
});

test("the WhatsApp icon is on at first, and the owner can take it off the store pages", async () => {
  const merchant = await createOwner("Whatsapp Icon");
  const { slug } = await createStore(merchant);
  await addProduct(merchant);
  await publish(merchant);

  const showsIcon = async () => (await (await request(`/store/${slug}`)).text()).includes('class="s-whatsapp');
  assert.equal(await showsIcon(), true);

  assert.equal((await patchStore(merchant, { showWhatsapp: false })).status, 200);
  assert.equal(await showsIcon(), false);

  assert.equal((await patchStore(merchant, { showWhatsapp: true })).status, 200);
  assert.equal(await showsIcon(), true);
  assert.equal((await patchStore(merchant, { showWhatsapp: "no" })).status, 400);
});
