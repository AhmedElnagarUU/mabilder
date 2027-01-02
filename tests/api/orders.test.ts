import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Product } from "../../src/features/products/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import {
  addProduct,
  createOwner,
  createStore,
  listOrders,
  orderBody,
  patchOrder,
  patchStore,
  postOrder,
  publish,
  readCode,
  readProduct,
  updateUser,
  visitorAddress,
  type Owner,
} from "./store-fixtures";

const DAY_MS = 24 * 60 * 60 * 1000;
const PRICE = 25_000;
const FEE = 5_000;

let owner: Owner;
let other: Owner;
let slug = "";

before(async () => {
  owner = await createOwner("Order Owner A");
  other = await createOwner("Order Owner B");
  slug = (await createStore(owner)).slug;
  await createStore(other);
  await addProduct(owner);
  assert.equal((await patchStore(owner, { deliveryFee: FEE })).status, 200);
  await publish(owner);
});

after(disconnectFromDatabase);

function line(product: Product, quantity = 1, size: string | null = null) {
  return { productId: product.id, quantity, size };
}

async function placeOne(product: Product, quantity = 1): Promise<string> {
  const response = await postOrder(slug, orderBody([line(product, quantity)], PRICE * quantity + FEE));
  assert.equal(response.status, 201, await response.clone().text());
  const { order } = (await response.json()) as { order: { number: number } };
  const saved = (await listOrders(owner)).find((candidate) => candidate.number === order.number);
  assert.ok(saved);
  return saved.id;
}

test("OR-1: the server prices the order and numbers it; AC-2: the answer holds only number, total, currency", async () => {
  const product = await addProduct(owner);
  const response = await postOrder(slug, orderBody([line(product, 2)], PRICE * 2 + FEE));
  assert.equal(response.status, 201, await response.clone().text());

  const { order } = (await response.json()) as { order: Record<string, unknown> };
  assert.deepEqual(Object.keys(order).sort(), ["currency", "number", "total"]);
  assert.equal(order.total, PRICE * 2 + FEE);

  const [saved] = await listOrders(owner);
  assert.equal(saved.number, order.number);
  assert.equal(saved.subtotal, PRICE * 2);
  assert.equal(saved.deliveryFee, FEE);
  assert.equal(saved.items[0].unitPrice, PRICE);
  assert.equal(saved.customer.phone, "+201001234567");
  assert.ok(!("visitorHash" in saved));
  assert.equal((await readProduct(owner, product.id)).stock, 8);
});

test("OR-1: a different expectedTotal is 409 price_changed and nothing is saved; sent prices are refused", async () => {
  const product = await addProduct(owner);
  const before = (await listOrders(owner)).length;

  const changed = await postOrder(slug, orderBody([line(product)], 100));
  assert.equal(changed.status, 409);
  assert.equal(await readCode(changed), "price_changed");

  const priced = await postOrder(slug, orderBody([{ ...line(product), unitPrice: 1 } as never], PRICE + FEE));
  assert.equal(priced.status, 400);

  assert.equal((await listOrders(owner)).length, before);
  assert.equal((await readProduct(owner, product.id)).stock, 10);
});

test("OR-2: when one product is short nothing is reserved and its id is returned", async () => {
  const plenty = await addProduct(owner, { stock: 5 });
  const scarce = await addProduct(owner, { stock: 1 });

  const response = await postOrder(slug, orderBody([line(plenty, 2), line(scarce, 2)], PRICE * 4 + FEE));
  assert.equal(response.status, 409);
  const body = (await response.json()) as { code: string; productIds: string[] };
  assert.equal(body.code, "out_of_stock");
  assert.deepEqual(body.productIds, [scarce.id]);
  assert.equal((await readProduct(owner, plenty.id)).stock, 5);
  assert.equal((await readProduct(owner, scarce.id)).stock, 1);
});

test("OR-2: sizes of one product share its stock", async () => {
  const product = await addProduct(owner, { stock: 3, sizes: ["S", "M"] });
  const response = await postOrder(slug, orderBody([line(product, 2, "S"), line(product, 2, "M")], PRICE * 4 + FEE));

  assert.equal(response.status, 409);
  assert.equal((await readProduct(owner, product.id)).stock, 3);
});

test("OR-3: the same requestId returns the first order and takes stock once", async () => {
  const product = await addProduct(owner);
  const body = orderBody([line(product)], PRICE + FEE);
  const first = await postOrder(slug, body);
  const second = await postOrder(slug, body);

  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  assert.deepEqual(await second.json(), await first.json());
  assert.equal((await readProduct(owner, product.id)).stock, 9);
});

test("OR-4: a size is required and must be one of the product's sizes", async () => {
  const product = await addProduct(owner, { sizes: ["S", "M"] });

  for (const size of [null, "XL"]) {
    const response = await postOrder(slug, orderBody([line(product, 1, size)], PRICE + FEE));
    assert.equal(response.status, 400, String(size));
  }

  assert.equal((await postOrder(slug, orderBody([line(product, 1, "M")], PRICE + FEE))).status, 201);
  assert.equal((await readProduct(owner, product.id)).stock, 9);
});

test("OR-5: line, quantity and phone limits are enforced and the honeypot stores nothing", async () => {
  const product = await addProduct(owner, { stock: 100 });
  const invalid = [
    orderBody([], FEE),
    orderBody(Array.from({ length: 21 }, () => line(product)), PRICE * 21 + FEE),
    orderBody([line(product, 11)], PRICE * 11 + FEE),
    orderBody([line(product, 6), line(product, 5)], PRICE * 11 + FEE),
    orderBody([line(product)], PRICE + FEE, {
      customer: { name: "Sara", phone: "1234567", city: "Cairo", address: "12 Tahrir Street" },
    }),
  ];

  for (const body of invalid) {
    assert.equal((await postOrder(slug, body)).status, 400);
  }

  const before = (await listOrders(owner)).length;
  const bot = await postOrder(slug, orderBody([line(product)], PRICE + FEE, { website: "http://bot.example" }));
  assert.equal(bot.status, 201);
  assert.equal((await listOrders(owner)).length, before);
  assert.equal((await readProduct(owner, product.id)).stock, 100);
});

test("OR-5: the 6th order from one visitor within an hour gets 429 and takes no stock", async () => {
  const product = await addProduct(owner, { stock: 20 });
  const ip = visitorAddress();

  for (let count = 0; count < 5; count += 1) {
    assert.equal((await postOrder(slug, orderBody([line(product)], PRICE + FEE), ip)).status, 201);
  }

  const sixth = await postOrder(slug, orderBody([line(product)], PRICE + FEE), ip);
  assert.equal(sixth.status, 429);
  assert.equal(await readCode(sixth), "rate_limited");
  assert.equal((await readProduct(owner, product.id)).stock, 15);
});

test("OR-6: statuses move forward only and cancelling puts the stock back once", async () => {
  const product = await addProduct(owner);
  const delivered = await placeOne(product);

  assert.equal((await patchOrder(owner, delivered, "shipped")).status, 409);

  for (const status of ["confirmed", "shipped", "delivered"]) {
    assert.equal((await patchOrder(owner, delivered, status)).status, 200, status);
  }

  const late = await patchOrder(owner, delivered, "cancelled");
  assert.equal(late.status, 409);
  assert.equal(await readCode(late), "invalid_status");

  const cancelled = await placeOne(product, 3);
  assert.equal((await readProduct(owner, product.id)).stock, 6);
  assert.equal((await patchOrder(owner, cancelled, "cancelled")).status, 200);
  assert.equal((await patchOrder(owner, cancelled, "cancelled")).status, 409);
  assert.equal((await patchOrder(owner, cancelled, "new")).status, 409);
  assert.equal((await readProduct(owner, product.id)).stock, 9);
});

test("PR-1: only the owner reads and changes their orders", async () => {
  const id = await placeOne(await addProduct(owner));

  assert.equal((await request("/api/orders")).status, 401);
  assert.equal((await request(`/api/orders/${id}`, { method: "PATCH", body: { status: "confirmed" } })).status, 401);
  assert.deepEqual(await listOrders(other), []);

  const foreign = await patchOrder(other, id, "confirmed");
  assert.equal(foreign.status, 404);
  assert.equal(await readCode(foreign), "order_not_found");
});

test("AC-2: the public store page shows no owner id and no exact stock", async () => {
  await addProduct(owner, { name: "Counted", stock: 73_519 });
  const page = await request(`/store/${slug}`);
  const html = await page.text();

  assert.equal(page.status, 200);
  assert.ok(!html.includes(owner.id));
  assert.ok(!html.includes("73519"));
  assert.ok(!html.includes("12 Tahrir Street"));
});

test("OR-7: the owner is notified of a new order", async () => {
  const merchant = await createOwner("Notified Owner");
  const store = await createStore(merchant);
  const product = await addProduct(merchant);
  await publish(merchant);

  assert.equal((await postOrder(store.slug, orderBody([line(product)], PRICE))).status, 201);

  const response = await request("/api/notifications", { cookie: merchant.cookie });
  const { items } = (await response.json()) as { items: { type: string; params: Record<string, unknown> }[] };
  const [notification] = items.filter((item) => item.type === "order_received");
  assert.equal(notification.params.number, 1);
  assert.equal(notification.params.customerName, "Sara Ali");
  assert.match(String(notification.params.total), /EGP.*250/);
});

test("OR-7: a notification that fails does not fail the order; AC-1: status changes stay open after the trial", async () => {
  const merchant = await createOwner("Unreachable Owner");
  const store = await createStore(merchant);
  const product = await addProduct(merchant);
  await publish(merchant);
  // Without an email address the notification cannot be created.
  await updateUser(merchant, { $rename: { email: "emailBackup" } });

  const response = await postOrder(store.slug, orderBody([line(product)], PRICE));
  await updateUser(merchant, { $rename: { emailBackup: "email" } });
  assert.equal(response.status, 201, await response.clone().text());

  await updateUser(merchant, { $set: { createdAt: new Date(Date.now() - 40 * DAY_MS) } });
  const [order] = await listOrders(merchant);
  assert.equal((await patchOrder(merchant, order.id, "confirmed")).status, 200);
});

test("the menu reads only the number of its owner's new orders", async () => {
  const read = async (cookie?: string) => request("/api/orders/new", { headers: cookie ? { cookie } : {} });
  assert.equal((await read()).status, 401);

  const count = async (who: Owner) => ((await (await read(who.cookie)).json()) as { count: number }).count;
  const before = await count(owner);
  await placeOne(await addProduct(owner));
  assert.equal(await count(owner), before + 1);
  assert.equal(await count(other), 0);
});
