import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Store } from "../../src/features/stores/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import { addProduct, createOwner, createStore, patchStore, productBody, publish, type Owner } from "./store-fixtures";

let owner: Owner;
let store: Store;

before(async () => {
  owner = await createOwner("Marketing A");
  store = await createStore(owner);
});

after(disconnectFromDatabase);

async function readStore(who: Owner): Promise<Store> {
  return ((await (await request("/api/store", { cookie: who.cookie })).json()) as { store: Store }).store;
}

async function page(path: string): Promise<{ status: number; text: string }> {
  const response = await request(path);
  return { status: response.status, text: await response.text() };
}

test("seo and pixels read as empty and are merged field by field, also in parallel", async () => {
  assert.equal(store.seo.title, "");
  assert.equal(store.pixels.meta, null);

  const responses = await Promise.all([
    patchStore(owner, { seo: { title: "Linen in Cairo" } }),
    patchStore(owner, { seo: { description: "Shirts cut in Cairo." } }),
    patchStore(owner, { pixels: { meta: "123456789012345" } }),
    patchStore(owner, { pixels: { ga4: "G-ABC1234567" } }),
  ]);
  assert.deepEqual(responses.map((response) => response.status), [200, 200, 200, 200]);

  const saved = await readStore(owner);
  assert.equal(saved.seo.title, "Linen in Cairo");
  assert.equal(saved.seo.description, "Shirts cut in Cairo.");
  assert.equal(saved.pixels.meta, "123456789012345");
  assert.equal(saved.pixels.ga4, "G-ABC1234567");
});

test("bad ids are refused and another owner cannot change them", async () => {
  for (const body of [{ pixels: { meta: "123');alert(1)//" } }, { pixels: { gtm: "GTM-1" } }, { seo: { googleVerification: "<x>" } }]) {
    assert.equal((await patchStore(owner, body)).status, 400, JSON.stringify(body));
  }

  const other = await createOwner("Marketing B");
  await createStore(other);
  assert.equal((await patchStore(other, { pixels: { meta: "999999999999999" } })).status, 200);
  assert.equal((await readStore(owner)).pixels.meta, "123456789012345");
});

test("an unpublished store has no sitemap or robots file", async () => {
  assert.equal((await page(`/store/${store.slug}/sitemap.xml`)).status, 404);
  assert.equal((await page(`/store/${store.slug}/robots.txt`)).status, 404);
});

test("a published store shows its tags, sitemap and robots, and keeps product search text", async () => {
  const product = await addProduct(owner, { seoTitle: "Blue linen shirt" });
  await publish(owner);

  const home = await page(`/store/${store.slug}`);
  assert.equal(home.status, 200);
  assert.match(home.text, /<title>Linen in Cairo<\/title>/);
  assert.match(home.text, /application\/ld\+json/);
  assert.doesNotMatch(home.text, /google-site-verification/);

  await patchStore(owner, { seo: { googleVerification: "abcdefghij1234567890" } });
  assert.match((await page(`/store/${store.slug}`)).text, /google-site-verification/);

  assert.match((await page(`/store/${store.slug}/p/${product.id}`)).text, /<title>Blue linen shirt<\/title>/);
  assert.match((await page(`/store/${store.slug}/cart`)).text, /noindex/);
  assert.match((await page(`/store/${store.slug}/sitemap.xml`)).text, new RegExp(`/p/${product.id}</loc>`));
  assert.match((await page(`/store/${store.slug}/robots.txt`)).text, /Sitemap: .*sitemap\.xml/);
  assert.match((await page("/robots.txt")).text, /Disallow: \/en\/shop/);
  assert.equal((await request("/sitemap.xml")).status, 200);

  // An update from a screen that does not know the search text keeps it.
  const update = await request(`/api/products/${product.id}`, { method: "PUT", cookie: owner.cookie, body: productBody() });
  assert.equal(((await update.json()) as { product: { seoTitle: string } }).product.seoTitle, "Blue linen shirt");
});
