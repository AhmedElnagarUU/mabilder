import assert from "node:assert/strict";
import { before, test } from "node:test";
import { connect, refused, succeed, type Json } from "./agent-client";
import { request } from "./client";
import { addProduct, createOwner, createStore, publish, type Owner } from "./store-fixtures";

let owner: Owner;
let token: string;
let slug: string;
let productId: string;

const statusOf = async (path: string) => (await request(`/store/${slug}${path}`)).status;

before(async () => {
  owner = await createOwner("Agent Pages Owner");
  slug = (await createStore(owner)).slug;
  productId = (await addProduct(owner)).id;
  await publish(owner);
  token = (await connect(owner)).access_token;
});

test("an agent makes a category with products, changes it, orders all of them and deletes it only by its exact name", async () => {
  const { category } = await succeed(token, "add_category", { name: "Agent bags", product_ids: [productId] });
  assert.equal(await statusOf(category.path), 200);
  await refused(token, "add_category", { name: "Agent bags" }, /already has a category/);

  const renamed = await succeed(token, "update_category", { category_id: category.id, name: "Agent totes", description: "Handmade" });
  assert.deepEqual([renamed.category.name, renamed.category.path], ["Agent totes", category.path]);

  const { category: second } = await succeed(token, "add_category", { name: "Agent hats" });
  const { categories } = await succeed(token, "list_categories");
  assert.equal(categories.find(({ id }: Json) => id === category.id).product_count, 1);

  const ids = categories.map(({ id }: Json) => id).reverse();
  assert.deepEqual((await succeed(token, "order_categories", { category_ids: ids })).categories.map(({ id }: Json) => id), ids);

  await refused(token, "delete_category", { category_id: second.id, category_name: "Agent totes" }, /nothing was deleted/);
  assert.equal((await succeed(token, "delete_category", { category_id: second.id, category_name: "Agent hats" })).deleted, true);

  await succeed(token, "update_category", { category_id: category.id, hidden: true });
  assert.equal(await statusOf(category.path), 404);
});

test("an agent's page stays hidden until the seller approves, and a ready page cannot be deleted", async () => {
  const table = [["Size", "Chest"], ["S", "88 cm"]];
  const { page } = await succeed(token, "add_store_page", { title: "Agent sizes", text: "Measure first.", table });
  assert.deepEqual([page.shown, page.table], [false, table]);
  assert.equal(await statusOf(page.path), 404);

  await refused(token, "update_store_page", { path: page.path, shown: true }, /seller_approved/);
  assert.equal(await statusOf(page.path), 404);
  await succeed(token, "update_store_page", { path: page.path, shown: true, seller_approved: true });
  assert.equal(await statusOf(page.path), 200);

  const { pages } = await succeed(token, "list_store_pages");
  assert.deepEqual(pages.filter(({ ready }: Json) => ready).map(({ path }: Json) => path), ["/about", "/contact", "/delivery", "/questions"]);

  await refused(token, "delete_store_page", { path: "/about", page_title: "About us" }, /shown: false/);
  await refused(token, "delete_store_page", { path: page.path, page_title: "Sizes" }, /nothing was deleted/);
  await refused(token, "update_store_page", { path: "/nothing-here", text: "x" }, /list_store_pages/);
  assert.equal((await succeed(token, "delete_store_page", { path: page.path, page_title: "Agent sizes" })).deleted, true);
  assert.equal(await statusOf(page.path), 404);
});

test("an agent changes what the store is about, and the style and own words stay", async () => {
  const before = (await succeed(token, "update_store", { tagline: "My own words" })).store;
  const { store } = await succeed(token, "update_store", { category: before.category === "beauty" ? "fashion" : "beauty" });
  assert.notEqual(store.category, before.category);
  assert.deepEqual([store.style, store.tagline], [before.style, "My own words"]);
});

test("an agent of another seller cannot reach these categories and pages", async () => {
  const other = await createOwner("Agent Pages Other");
  await createStore(other);
  const { access_token: otherToken } = await connect(other);
  const { category } = await succeed(token, "add_category", { name: "Only mine" });

  await refused(otherToken, "update_category", { category_id: category.id, name: "Taken" }, /not found/i);
  await refused(otherToken, "delete_category", { category_id: category.id, category_name: "Only mine" }, /not found/i);
});
