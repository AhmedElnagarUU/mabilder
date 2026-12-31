import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Product } from "../../src/features/products/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import {
  addProduct,
  createOwner,
  createStore,
  listOrders,
  orderBody,
  patchOrder,
  postOrder,
  publish,
  readProduct,
  visitorAddress,
  type Owner,
} from "./store-fixtures";

const PRICE = 25_000;

let owner: Owner;
let slug = "";

before(async () => {
  owner = await createOwner("Concurrency Owner");
  slug = (await createStore(owner)).slug;
  await addProduct(owner);
  await publish(owner);
});

after(disconnectFromDatabase);

function body(product: Product) {
  return orderBody([{ productId: product.id, quantity: 1 }], PRICE);
}

async function statuses(requests: Promise<Response>[]): Promise<number[]> {
  return (await Promise.all(requests)).map((response) => response.status);
}

function count(values: number[], wanted: number): number {
  return values.filter((value) => value === wanted).length;
}

test("OR-2: 10 parallel orders for a stock of 3 give exactly 3 orders and stock 0", async () => {
  const product = await addProduct(owner, { stock: 3 });
  const before = (await listOrders(owner)).length;

  const results = await statuses(Array.from({ length: 10 }, () => postOrder(slug, body(product))));

  assert.equal(count(results, 201), 3);
  assert.equal(count(results, 409), 7);
  assert.equal((await readProduct(owner, product.id)).stock, 0);

  const orders = await listOrders(owner);
  assert.equal(orders.length, before + 3);
  assert.equal(new Set(orders.map((order) => order.number)).size, orders.length);
});

test("OR-3: 5 parallel posts with one requestId give one order", async () => {
  const product = await addProduct(owner, { stock: 10 });
  const before = (await listOrders(owner)).length;
  const shared = body(product);
  const ip = visitorAddress();

  const responses = await Promise.all(Array.from({ length: 5 }, () => postOrder(slug, shared, ip)));
  const answers = await Promise.all(responses.map((response) => response.json()));

  assert.deepEqual(responses.map((response) => response.status), [201, 201, 201, 201, 201]);
  answers.forEach((answer) => assert.deepEqual(answer, answers[0]));
  assert.equal((await listOrders(owner)).length, before + 1);
  assert.equal((await readProduct(owner, product.id)).stock, 9);
});

test("OR-5: parallel orders from one visitor never pass the hourly limit", async () => {
  const product = await addProduct(owner, { stock: 20 });
  const ip = visitorAddress();

  const results = await statuses(Array.from({ length: 10 }, () => postOrder(slug, body(product), ip)));
  const accepted = count(results, 201);

  assert.ok(accepted <= 5, `${accepted} orders were accepted`);
  assert.equal(count(results, 429), 10 - accepted);
  assert.equal((await readProduct(owner, product.id)).stock, 20 - accepted);
});

test("OR-6: 5 parallel cancels put the stock back once", async () => {
  const product = await addProduct(owner, { stock: 4 });
  assert.equal((await postOrder(slug, body(product))).status, 201);
  const [order] = await listOrders(owner);

  const results = await statuses(Array.from({ length: 5 }, () => patchOrder(owner, order.id, "cancelled")));

  assert.equal(count(results, 200), 1);
  assert.equal(count(results, 409), 4);
  assert.equal((await readProduct(owner, product.id)).stock, 4);
});
