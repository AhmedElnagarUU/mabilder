import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Product } from "../../src/features/products/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import {
  addProduct,
  createOwner,
  createStore,
  orderBody,
  postOrder,
  productBody,
  publish,
  readCode,
  readProduct,
  type Owner,
} from "./store-fixtures";

let owner: Owner;
let other: Owner;
let storeless: Owner;
let slug = "";

before(async () => {
  owner = await createOwner("Product Owner A");
  other = await createOwner("Product Owner B");
  storeless = await createOwner("Product Owner C");
  slug = (await createStore(owner)).slug;
  await createStore(other);
  await addProduct(owner);
  await publish(owner);
});

after(disconnectFromDatabase);

test("PR-1: the product routes answer 401 when signed out", async () => {
  const responses = await Promise.all([
    request("/api/products"),
    request("/api/products", { method: "POST", body: productBody() }),
    request("/api/products/64b0000000000000000000ff", { method: "PUT", body: productBody() }),
    request("/api/products/64b0000000000000000000ff", { method: "DELETE" }),
  ]);

  assert.deepEqual(responses.map((response) => response.status), [401, 401, 401, 401]);
});

test("PR-1: nobody else can see or change a product", async () => {
  const product = await addProduct(owner, { name: "Private" });

  for (const intruder of [other, storeless]) {
    const update = await request(`/api/products/${product.id}`, { method: "PUT", cookie: intruder.cookie, body: productBody() });
    const remove = await request(`/api/products/${product.id}`, { method: "DELETE", cookie: intruder.cookie });
    assert.equal(update.status, 404);
    assert.equal(await readCode(update), "product_not_found");
    assert.equal(remove.status, 404);
  }

  const listed = await request("/api/products", { cookie: other.cookie });
  assert.deepEqual(((await listed.json()) as { products: Product[] }).products, []);
  assert.equal((await request("/api/products", { cookie: storeless.cookie })).status, 404);
  assert.equal((await readProduct(owner, product.id)).name, "Private");

  const badId = await request("/api/products/not-an-id", { method: "DELETE", cookie: owner.cookie });
  assert.equal(badId.status, 404);
});

test("PR-2: name, price above 0, stock and 1 to 8 photos are required; oldPrice is above price", async () => {
  const invalid = [
    { name: "" },
    { name: undefined },
    { price: 0 },
    { price: 10.5 },
    { stock: -1 },
    { stock: undefined },
    { photos: [] },
    { photos: Array.from({ length: 9 }, (_, index) => `https://example.com/${index}.jpg`) },
    { oldPrice: 25_000 },
  ];

  for (const overrides of invalid) {
    const response = await request("/api/products", { method: "POST", cookie: owner.cookie, body: productBody(overrides) });
    assert.equal(response.status, 400, JSON.stringify(overrides));
    assert.equal(await readCode(response), "invalid_request");
  }

  const valid = await addProduct(owner, { stock: 0, oldPrice: 30_000 });
  assert.equal(valid.stock, 0);
  assert.equal(valid.oldPrice, 30_000);
});

test("PR-1: the owner lists newest first, updates and deletes their products", async () => {
  const older = await addProduct(owner, { name: "Older" });
  const newer = await addProduct(owner, { name: "Newer" });
  const list = async () =>
    ((await (await request("/api/products", { cookie: owner.cookie })).json()) as { products: Product[] }).products;

  assert.deepEqual((await list()).slice(0, 2).map((product) => product.id), [newer.id, older.id]);

  const updated = await request(`/api/products/${older.id}`, {
    method: "PUT",
    cookie: owner.cookie,
    body: productBody({ name: "Changed", stock: 4 }),
  });
  assert.equal(updated.status, 200);
  assert.equal((await readProduct(owner, older.id)).name, "Changed");

  const removed = await request(`/api/products/${older.id}`, { method: "DELETE", cookie: owner.cookie });
  assert.equal(removed.status, 200);
  assert.ok(!(await list()).some((product) => product.id === older.id));
});

test("PR-3: a hidden product is not in the store and cannot be ordered", async () => {
  const hidden = await addProduct(owner, { name: "Secret Hidden Jacket", active: false });

  const response = await postOrder(slug, orderBody([{ productId: hidden.id, quantity: 1 }], hidden.price));
  assert.equal(response.status, 409);
  const body = (await response.json()) as { code: string; productIds: string[] };
  assert.equal(body.code, "out_of_stock");
  assert.deepEqual(body.productIds, [hidden.id]);
  assert.equal((await readProduct(owner, hidden.id)).stock, 10);

  const page = await request(`/store/${slug}`);
  assert.equal(page.status, 200);
  assert.ok(!(await page.text()).includes("Secret Hidden Jacket"));
});

test("PR-1: saving a form opened before a sale does not put sold items back", async () => {
  const product = await addProduct(owner, { name: "Edited While Selling", stock: 5 });
  const total = product.price * 2;
  const ordered = await postOrder(slug, orderBody([{ productId: product.id, quantity: 2 }], total));
  assert.equal(ordered.status, 201, await ordered.clone().text());

  const save = (stock: number, stockBefore: number) =>
    request(`/api/products/${product.id}`, {
      method: "PUT",
      cookie: owner.cookie,
      body: { ...productBody({ name: "Renamed", stock }), stockBefore },
    });

  assert.equal((await save(5, 5)).status, 200);
  assert.equal((await readProduct(owner, product.id)).stock, 3);

  assert.equal((await save(15, 5)).status, 200);
  assert.equal((await readProduct(owner, product.id)).stock, 13);

  assert.equal((await save(0, 20)).status, 200);
  assert.equal((await readProduct(owner, product.id)).stock, 0);
});
