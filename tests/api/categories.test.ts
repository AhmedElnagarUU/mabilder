import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { ListedCategory } from "../../src/features/categories/types";
import type { Store } from "../../src/features/stores/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import { addProduct, createOwner, createStore, publish, readCode, readProduct, updateUser, type Owner } from "./store-fixtures";

let owner: Owner;
let other: Owner;
let store: Store;

before(async () => {
  [owner, other] = await Promise.all([createOwner("Category Owner A"), createOwner("Category Owner B")]);
  [store] = await Promise.all([createStore(owner, { style: "atelier" }), createStore(other)]);
});

after(disconnectFromDatabase);

const send = (path: string, method: string, body?: unknown, cookie: string | undefined = owner.cookie) =>
  request(`/api/categories${path}`, { method, cookie, body });

async function list(who = owner): Promise<ListedCategory[]> {
  const response = await request("/api/categories", { cookie: who.cookie });
  assert.equal(response.status, 200);
  return ((await response.json()) as { categories: ListedCategory[] }).categories;
}

const named = async (name: string) => (await list()).find((category) => category.name === name)!;
const page = async (path = "") => request(`/store/${store.slug}${path}`);

test("the groups products already have become categories by themselves", async () => {
  await addProduct(owner, { name: "Tote", category: "Bags" });
  await addProduct(owner, { name: "Hidden Tote", category: "Bags", active: false });
  await addProduct(owner, { name: "Scarf", category: "شال" });
  await addProduct(owner, { name: "Loose Thing" });
  await publish(owner);

  const categories = await list();
  assert.deepEqual(categories.map(({ name, slug, productCount }) => [name, slug, productCount]), [["شال", "شال", 1], ["Bags", "bags", 2]]);
  // Reading again adds nothing.
  assert.deepEqual(await list(), categories);
});

test("a category has a page with its words, its products and the path to it", async () => {
  const { id } = await named("Bags");
  const saved = await send(`/${id}`, "PATCH", {
    description: "Leather bags made by hand.", seoTitle: "Leather bags in Egypt", photoUrl: "https://uploads.test.local/stores/x/products/bag.webp",
  });
  assert.equal(saved.status, 200);

  const response = await page("/c/bags");
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /<title>Leather bags in Egypt<\/title>/);
  assert.match(html, /<h1[^>]*>Bags<\/h1>/);
  assert.match(html, /Leather bags made by hand\./);
  assert.match(html, /Tote/);
  assert.doesNotMatch(html.slice(html.indexOf("<main"), html.indexOf("</main")), /Scarf|Hidden Tote/);

  const arabic = await page(`/c/${encodeURIComponent("شال")}`);
  assert.equal(arabic.status, 200);
  assert.match(await arabic.text(), /Scarf/);
  assert.equal((await page("/c/nothing")).status, 404);

  const home = await (await page()).text();
  assert.match(home, /href="[^"]*\/c\/bags"/);
  const sitemap = await (await page("/sitemap.xml")).text();
  assert.match(sitemap, /\/c\/bags<\/loc>/);
  assert.match(sitemap, /\/c\/%D8%B4%D8%A7%D9%84<\/loc>/);
});

test("a new name goes to the products and the address stays", async () => {
  const { id } = await named("Bags");
  assert.equal((await send(`/${id}`, "PATCH", { name: "Hand bags" })).status, 200);

  const renamed = await named("Hand bags");
  assert.deepEqual([renamed.slug, renamed.productCount, renamed.description], ["bags", 2, "Leather bags made by hand."]);
  assert.match(await (await page("/c/bags")).text(), /<h1[^>]*>Hand bags<\/h1>/);
  assert.equal((await list()).length, 2);
});

test("a hidden category has no page or link, and its products are still sold", async () => {
  const { id } = await named("Hand bags");
  await send(`/${id}`, "PATCH", { hidden: true });
  assert.equal((await page("/c/bags")).status, 404);
  const home = await (await page()).text();
  assert.match(home, /Tote/);
  assert.doesNotMatch(home, /Hand bags/);
  await send(`/${id}`, "PATCH", { hidden: false });
  assert.equal((await page("/c/bags")).status, 200);
});

test("the seller makes a category, chooses its products, and changes the order", async () => {
  const scarf = await addProduct(owner, { name: "Blue Scarf", category: "شال" });
  const made = await send("", "POST", { name: "Gifts", productIds: [scarf.id, "nonsense"] });
  assert.equal(made.status, 201);
  assert.equal((await readProduct(owner, scarf.id)).category, "Gifts");
  assert.equal((await named("شال")).productCount, 1);

  const categories = await list();
  assert.deepEqual(categories.map(({ name }) => name), ["شال", "Hand bags", "Gifts"]);
  const ids = categories.map(({ id }) => id).reverse();
  assert.equal((await send("/order", "PUT", { ids })).status, 200);
  assert.deepEqual((await list()).map(({ id }) => id), ids);
  assert.equal((await send("/order", "PUT", { ids: ids.slice(1) })).status, 404);
  assert.equal((await send("/order", "PUT", { ids: [ids[0], ids[0], ids[1]] })).status, 404);

  const gifts = await named("Gifts");
  await send(`/${gifts.id}`, "PATCH", { productIds: [] });
  assert.equal((await readProduct(owner, scarf.id)).category, "");
  // Without a product customers have nothing to see there.
  assert.equal((await page("/c/gifts")).status, 404);
});

test("two categories cannot have the same name", async () => {
  for (const name of ["Gifts", " gifts "]) {
    const response = await send("", "POST", { name });
    assert.equal(response.status, 409);
    assert.equal(await readCode(response), "category_exists");
  }

  const { id } = await named("Gifts");
  assert.equal((await send(`/${id}`, "PATCH", { name: "HAND BAGS" })).status, 409);
  assert.equal((await send(`/${id}`, "PATCH", { name: "GIFTS" })).status, 200);
});

test("a deleted category leaves its products without one", async () => {
  const before = await named("Hand bags");
  assert.equal((await send(`/${before.id}`, "DELETE")).status, 200);
  assert.ok((await list()).every(({ name }) => name !== "Hand bags"));
  assert.equal((await page("/c/bags")).status, 404);
  assert.match(await (await page()).text(), /Tote/);
  assert.equal((await send(`/${before.id}`, "DELETE")).status, 404);
});

test("only the owner reads and changes the categories, with correct values", async () => {
  const { id } = await named("GIFTS");
  const anonymous = await Promise.all([
    request("/api/categories"),
    request("/api/categories", { method: "POST", body: { name: "x" } }),
    request(`/api/categories/${id}`, { method: "PATCH", body: { name: "x" } }),
    request(`/api/categories/${id}`, { method: "DELETE" }),
    request("/api/categories/order", { method: "PUT", body: { ids: [id] } }),
  ]);
  assert.ok(anonymous.every(({ status }) => status === 401));

  assert.equal((await send(`/${id}`, "PATCH", { name: "Mine" }, other.cookie)).status, 404);
  assert.equal((await send(`/${id}`, "DELETE", undefined, other.cookie)).status, 404);
  assert.equal((await send("/order", "PUT", { ids: [id] }, other.cookie)).status, 404);
  assert.deepEqual(await list(other), []);

  for (const body of [{}, { name: " " }, { name: "x".repeat(41) }, { name: "a", photoUrl: "javascript:alert(1)" }, { name: "a", slug: "b" }]) {
    assert.equal((await send("", "POST", body)).status, 400, JSON.stringify(body));
  }
});

test("a seller whose plan ended cannot change categories", async () => {
  await updateUser(owner, { $set: { createdAt: new Date("2020-01-01") } });
  const { id } = await named("GIFTS");
  const answers = await Promise.all([
    send("", "POST", { name: "New" }), send(`/${id}`, "PATCH", { name: "New" }), send(`/${id}`, "DELETE"), send("/order", "PUT", { ids: [id] }),
  ]);
  assert.ok(answers.every(({ status }) => status === 402));
});
