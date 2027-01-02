import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { ListedPage, StorePage } from "../../src/features/store-pages/types";
import type { Store } from "../../src/features/stores/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import { addProduct, createOwner, createStore, patchStore, publish, updateUser, type Owner } from "./store-fixtures";

let owner: Owner;
let other: Owner;
let store: Store;

before(async () => {
  [owner, other] = await Promise.all([createOwner("Pages Owner A"), createOwner("Pages Owner B")]);
  [store] = await Promise.all([createStore(owner, { locale: "en" }), createStore(other, { locale: "ar" })]);
  await addProduct(owner, { name: "Tote", category: "Bags" });
  await publish(owner);
});

after(disconnectFromDatabase);

const send = (path: string, method: string, body?: unknown, cookie: string | undefined = owner.cookie) =>
  request(`/api/store-pages${path}`, { method, cookie, body });
const page = (path = "") => request(`/store/${store.slug}${path}`);

async function list(who = owner): Promise<ListedPage[]> {
  const response = await request("/api/store-pages", { cookie: who.cookie });
  assert.equal(response.status, 200);
  return ((await response.json()) as { pages: ListedPage[] }).pages;
}

test("a store starts with four ready pages in its language, hidden until the seller turns them on", async () => {
  const pages = await list();
  assert.deepEqual(pages.map(({ slug, ready, shown }) => [slug, ready, shown]), [
    ["about", "about", false], ["contact", "contact", false], ["delivery", "delivery", false], ["questions", "questions", false],
  ]);
  assert.match((await list(other))[0].title, /[\u0600-\u06ff]/);

  assert.equal((await page("/about")).status, 404);
  assert.doesNotMatch(await (await page()).text(), /href="[^"]*\/about"/);
});

test("a page turned on has its words, is linked and is in the sitemap", async () => {
  const saved = await send("/about", "PATCH", { text: "We started at a small table.", button: { label: "See bags", opens: "c/bags" }, shown: true });
  assert.equal(saved.status, 200);

  const response = await page("/about");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /We started at a small table\./);
  assert.match(html, /href="[^"]*\/c\/bags"[^>]*>See bags/);
  assert.match(html, new RegExp(`<title>About us · ${store.name}</title>`));
  assert.match(await (await page()).text(), /href="[^"]*\/about"/);
  const sitemap = await (await page("/sitemap.xml")).text();
  assert.match(sitemap, /\/about<\/loc>/);
  assert.match(sitemap, /\/products<\/loc>/);

  await send("/about", "PATCH", { shown: false });
  assert.equal((await page("/about")).status, 404);
});

test("the contact page shows what the foot of the store shows, and no more", async () => {
  await send("/contact", "PATCH", { shown: true, contact: { address: "12 Tahrir Street", instagram: "@monawear" } });
  const html = await (await page("/contact")).text();
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main"));
  assert.match(main, /12 Tahrir Street/);
  assert.match(main, /href="https:\/\/www\.instagram\.com\/monawear"/);
  assert.doesNotMatch(main, /Working hours/);
  assert.match(await (await page()).text(), /12 Tahrir Street/);
});

test("the delivery page takes its prices from Shipping", async () => {
  await patchStore(owner, { deliveryFee: 8000, shipping: { byPlace: true, prices: { cairo: 5000 }, freeFrom: null, days: "2-4" } });
  await send("/delivery", "PATCH", { shown: true });
  const html = await (await page("/delivery")).text();
  assert.match(html, /Cairo[\s\S]{0,200}50/);
  assert.match(html, /All other governorates[\s\S]{0,200}80/);
  assert.match(html, /Arrives in 2-4 days/);
});

test("the seller adds a page with a table, changes it and deletes it", async () => {
  const made = await send("", "POST", { title: "Size guide", table: [["Size", "Chest"], ["S", "88 cm"], ["M", ""]], shown: true });
  assert.equal(made.status, 201);
  const { page: saved } = (await made.json()) as { page: StorePage };
  assert.equal(saved.slug, "size-guide");

  const html = await (await page("/size-guide")).text();
  assert.match(html, /<td>88 cm<\/td>/);
  assert.doesNotMatch(html, /<td>M<\/td>/);

  // A title may not take the address of another page.
  const taken = await Promise.all(["Products", "Cart", "About"].map((title) => send("", "POST", { title }).then((response) => response.json() as Promise<{ page: StorePage }>)));
  assert.deepEqual(taken.map(({ page: { slug } }) => slug).sort(), ["about-2", "cart-2", "products-2"]);

  const arabic = (await (await send("", "POST", { title: "دليل المقاسات", text: "قِس جسمك", shown: true })).json()) as { page: StorePage };
  assert.equal(arabic.page.slug, "دليل-المقاسات");
  const shown = await page(`/${encodeURIComponent(arabic.page.slug)}`);
  assert.equal(shown.status, 200);

  assert.equal((await send("/size-guide", "PATCH", { title: "Sizes" })).status, 200);
  assert.match(await (await page("/size-guide")).text(), /<h1[^>]*>Sizes<\/h1>/);
  assert.equal((await send("/size-guide", "DELETE")).status, 200);
  assert.equal((await page("/size-guide")).status, 404);
  assert.equal((await send("/size-guide", "DELETE")).status, 404);
  assert.equal((await send("/about", "DELETE")).status, 404);
});

test("all products are on one page", async () => {
  const response = await page("/products");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<h1[^>]*>All products<\/h1>/);
  assert.match(html, /Tote/);
  assert.equal((await page("/nothing-here")).status, 404);
});

test("only the owner changes the pages of a store, with correct values", async () => {
  const anonymous = await Promise.all([
    request("/api/store-pages"), request("/api/store-pages", { method: "POST", body: { title: "x" } }),
    request("/api/store-pages/about", { method: "PATCH", body: { shown: true } }), request("/api/store-pages/about", { method: "DELETE" }),
  ]);
  assert.ok(anonymous.every(({ status }) => status === 401));

  await send("", "POST", { title: "Mine" });
  assert.equal((await send("/mine", "PATCH", { title: "Yours" }, other.cookie)).status, 404);
  assert.equal((await send("/mine", "DELETE", undefined, other.cookie)).status, 404);

  for (const body of [{}, { title: "" }, { title: "a", slug: "b" }, { title: "a", button: { label: "x", opens: "https://a.example" } }]) {
    assert.equal((await send("", "POST", body)).status, 400, JSON.stringify(body));
  }
});

test("a seller whose plan ended cannot change pages", async () => {
  await updateUser(owner, { $set: { createdAt: new Date("2020-01-01") } });
  const answers = await Promise.all([send("", "POST", { title: "New" }), send("/about", "PATCH", { shown: true }), send("/mine", "DELETE")]);
  assert.ok(answers.every(({ status }) => status === 402));
});
