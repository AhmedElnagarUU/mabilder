import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { LandingPage } from "../../src/features/landing-pages/types";
import { countNewOrders, getSalesSummary, searchOrders } from "../../src/features/orders/service";
import { connectToDatabase, disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import {
  createPage,
  deletePage,
  getPage,
  linkPage,
  PAGE_FEE,
  PAGE_PRICE,
  pageOrderBody,
  pageProduct,
  patchPage,
  postPageOrder,
  publishLinkedPage,
  publishOwnPage,
  undoPage,
} from "./landing-page-fixtures";
import {
  addProduct,
  createOwner,
  createStore,
  listOrders,
  orderBody,
  patchOrder,
  postOrder,
  publish,
  readCode,
  readProduct,
  updateUser,
  visitorAddress,
  type Owner,
} from "./store-fixtures";

const TOTAL = PAGE_PRICE + PAGE_FEE;
const STORE_PRICE = 25_000;

let seller: Owner;

before(async () => {
  seller = await createOwner("Page Orders Seller");
});

after(disconnectFromDatabase);

async function orderNumber(response: Response): Promise<number> {
  assert.equal(response.status, 201, await response.clone().text());
  return ((await response.json()) as { order: { number: number } }).order.number;
}

async function stockOf(owner: Owner, page: LandingPage): Promise<number> {
  return (await getPage(owner, page.id)).product.stock;
}

test("without a store: order, notification, status and cancel, which gives the stock back once", async () => {
  const page = await publishOwnPage(seller, { sizes: ["S", "M"] });
  const response = await postPageOrder(page.slug, pageOrderBody(PAGE_PRICE * 2 + PAGE_FEE, { size: "M", quantity: 2 }));
  assert.equal(response.status, 201, await response.clone().text());
  assert.deepEqual(await response.json(), { order: { number: 1, total: PAGE_PRICE * 2 + PAGE_FEE, currency: "EGP" } });

  const [order] = await listOrders(seller);
  assert.deepEqual([order.pageId, order.pageName, order.deliveryFee], [page.id, page.name, PAGE_FEE]);
  assert.deepEqual([order.items[0].name, order.items[0].size, order.items[0].quantity], ["Desk Lamp", "M", 2]);
  assert.equal(await stockOf(seller, page), 8);
  assert.equal(await countNewOrders(seller.id), 1);
  assert.equal((await searchOrders(seller.id, { text: "Sara" }, 10))?.length, 1);

  const notifications = await request("/api/notifications", { cookie: seller.cookie });
  const { items } = (await notifications.json()) as { items: { type: string; params: Record<string, unknown> }[] };
  assert.equal(items.find((item) => item.type === "order_received")?.params.number, 1);

  const stranger = await createOwner("Page Orders Stranger");
  assert.equal((await patchOrder(stranger, order.id, "confirmed")).status, 404);

  assert.equal((await patchOrder(seller, order.id, "confirmed")).status, 200);
  const cancels = await Promise.all(Array.from({ length: 3 }, () => patchOrder(seller, order.id, "cancelled")));
  assert.deepEqual(cancels.map(({ status }) => status).sort(), [200, 409, 409]);
  assert.equal(await stockOf(seller, page), 10);
  assert.equal((await request("/en/shop/orders", { cookie: seller.cookie })).status, 200);
  await deletePage(seller, page.id);
});

test("price_changed, a wrong size, a bad phone and the honeypot save nothing", async () => {
  const page = await publishOwnPage(seller, { sizes: ["S"] });
  const before = (await listOrders(seller)).length;

  const changed = await postPageOrder(page.slug, pageOrderBody(100, { size: "S" }));
  assert.equal(changed.status, 409);
  assert.equal(await readCode(changed), "price_changed");

  const wrongSize = await postPageOrder(page.slug, pageOrderBody(TOTAL, { size: "XL" }));
  assert.equal(wrongSize.status, 400);
  assert.equal(((await wrongSize.json()) as { errors: { path: string }[] }).errors[0].path, "size");

  const customer = { name: "Sara", phone: "1234567", city: "Cairo", address: "12 Tahrir Street" };
  assert.equal((await postPageOrder(page.slug, pageOrderBody(TOTAL, { size: "S", customer }))).status, 400);
  assert.equal((await postPageOrder(page.slug, pageOrderBody(TOTAL, { size: "S", price: 1 }))).status, 400);
  assert.equal((await postPageOrder(page.slug, pageOrderBody(TOTAL, { size: "S", website: "http://bot.example" }))).status, 201);

  assert.equal((await listOrders(seller)).length, before);
  assert.equal(await stockOf(seller, page), 10);
  await deletePage(seller, page.id);
});

test("10 orders at once for a stock of 3 give 3 orders with their own numbers; the rest are sold out", async () => {
  const owner = await createOwner("Page Orders Race");
  const page = await publishOwnPage(owner, { stock: 3 });
  const answers = await Promise.all(Array.from({ length: 10 }, () => postPageOrder(page.slug, pageOrderBody(TOTAL))));
  const refused = answers.filter(({ status }) => status !== 201);

  assert.equal(refused.length, 7);

  for (const response of refused) {
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), {
      error: "Some products are out of stock.",
      code: "out_of_stock",
      productIds: [page.id],
    });
  }

  const orders = await listOrders(owner);
  assert.deepEqual(orders.map(({ number }) => number).sort(), [1, 2, 3]);
  assert.equal(await stockOf(owner, page), 0);
});

test("one requestId gives one order, also when it is sent at the same moment", async () => {
  const owner = await createOwner("Page Orders Twin");
  const page = await publishOwnPage(owner);
  const body = pageOrderBody(TOTAL);
  const ip = visitorAddress();
  const answers = await Promise.all(Array.from({ length: 4 }, () => postPageOrder(page.slug, body, ip)));
  const numbers = await Promise.all(answers.map(orderNumber));

  assert.equal(new Set(numbers).size, 1);
  assert.equal((await listOrders(owner)).length, 1);
  assert.equal(await stockOf(owner, page), 9);
});

test("the 6th order of one visitor within an hour gets 429 and takes no stock", async () => {
  const owner = await createOwner("Page Orders Limit");
  const page = await publishOwnPage(owner);
  const ip = visitorAddress();

  for (let count = 0; count < 5; count += 1) {
    assert.equal((await postPageOrder(page.slug, pageOrderBody(TOTAL), ip)).status, 201);
  }

  const sixth = await postPageOrder(page.slug, pageOrderBody(TOTAL), ip);
  assert.equal(sixth.status, 429);
  assert.equal(await readCode(sixth), "rate_limited");
  assert.equal(await stockOf(owner, page), 5);
});

test("an edit or undo after a sale does not put the sold items back", async () => {
  const owner = await createOwner("Page Orders Edit");
  const page = await publishOwnPage(owner);
  assert.equal((await postPageOrder(page.slug, pageOrderBody(TOTAL))).status, 201);

  const edit = { version: page.version, product: pageProduct({ name: "Better Lamp" }), stockBefore: 10 };
  assert.equal((await patchPage(owner, page.id, edit)).status, 200);
  assert.equal(await stockOf(owner, page), 9);
  assert.equal((await undoPage(owner, page.id)).status, 200);
  assert.equal(await stockOf(owner, page), 9);
});

test("a store created later goes on after the page's numbers and the seller keeps one list", async () => {
  const owner = await createOwner("Page Orders Later Store");
  const page = await publishOwnPage(owner);
  assert.equal(await orderNumber(await postPageOrder(page.slug, pageOrderBody(TOTAL))), 1);
  assert.equal(await orderNumber(await postPageOrder(page.slug, pageOrderBody(TOTAL))), 2);

  const store = await createStore(owner, { currency: "SAR" });
  const product = await addProduct(owner);
  await publish(owner);
  const storeOrder = orderBody([{ productId: product.id, quantity: 1 }], STORE_PRICE);
  assert.equal(await orderNumber(await postOrder(store.slug, storeOrder)), 3);
  assert.equal(await orderNumber(await postPageOrder(page.slug, pageOrderBody(TOTAL))), 4);

  const orders = await listOrders(owner);
  assert.deepEqual(orders.map(({ number }) => number).sort(), [1, 2, 3, 4]);
  assert.equal(orders.find(({ number }) => number === 3)?.pageId, undefined);
  assert.equal(await countNewOrders(owner.id), 4);

  // Pounds of the page and riyals of the store are never added.
  const sales = await getSalesSummary(owner.id, 30);
  assert.equal(sales?.currency, "SAR");
  assert.equal(sales?.summary.ordered, STORE_PRICE);
  assert.equal(sales?.summary.statusCounts.new, 4);
  assert.deepEqual(sales?.summary.bestProducts.map(({ productId }) => productId), [product.id]);

  const old = orders.find(({ number }) => number === 1);
  assert.ok(old);
  assert.equal((await patchOrder(owner, old.id, "cancelled")).status, 200);
  assert.equal(await stockOf(owner, page), 8);
});

test("a linked page sells the store's stock at the store's price, in the store's book", async () => {
  const owner = await createOwner("Page Orders Linked");
  const store = await createStore(owner);
  const product = await addProduct(owner, { stock: 5 });
  await publish(owner);
  const page = await publishLinkedPage(owner, product.id);

  const storeOrder = orderBody([{ productId: product.id, quantity: 1 }], STORE_PRICE);
  assert.equal(await orderNumber(await postOrder(store.slug, storeOrder)), 1);
  assert.equal(await orderNumber(await postPageOrder(page.slug, pageOrderBody(STORE_PRICE * 2, { quantity: 2 }))), 2);
  assert.equal((await readProduct(owner, product.id)).stock, 2);

  const [order] = await listOrders(owner);
  assert.deepEqual([order.pageName, order.items[0].productId], [page.name, product.id]);

  // The order is still the store's after the page has its own product.
  assert.equal((await linkPage(owner, page.id, { linked: false })).status, 200);
  assert.equal((await patchOrder(owner, order.id, "cancelled")).status, 200);
  assert.equal((await readProduct(owner, product.id)).stock, 4);
  assert.equal(await stockOf(owner, page), 2);
});

test("drafts, a deactivated owner and a closed store take no orders; an unpublished store does", async () => {
  const owner = await createOwner("Page Orders Closed");
  await createStore(owner);
  const product = await addProduct(owner);
  const linked = await publishLinkedPage(owner, product.id);
  const own = await publishOwnPage(owner);
  const draft = await createPage(owner, { product: pageProduct() });
  const sendLinked = () => postPageOrder(linked.slug, pageOrderBody(STORE_PRICE));
  const sendOwn = () => postPageOrder(own.slug, pageOrderBody(TOTAL));

  const unpublished = await postPageOrder(draft.slug, pageOrderBody(PAGE_PRICE));
  assert.equal(unpublished.status, 404);
  assert.equal(await readCode(unpublished), "page_not_found");
  assert.equal((await sendLinked()).status, 201);

  const mongo = await connectToDatabase();
  await mongo.connection.collection("stores").updateOne({ ownerId: owner.id }, { $set: { closedReason: "Test" } });
  assert.equal((await sendLinked()).status, 404);
  assert.equal((await sendOwn()).status, 404);

  await mongo.connection.collection("stores").updateOne({ ownerId: owner.id }, { $set: { closedReason: null } });
  assert.equal((await sendOwn()).status, 201);

  await updateUser(owner, { $set: { inactive: true } });
  assert.equal((await sendOwn()).status, 404);
});

test("orders stay when their page is deleted, and can still be cancelled", async () => {
  const owner = await createOwner("Page Orders Deleted");
  const page = await publishOwnPage(owner);
  assert.equal((await postPageOrder(page.slug, pageOrderBody(TOTAL))).status, 201);
  assert.equal((await deletePage(owner, page.id)).status, 200);

  const [order] = await listOrders(owner);
  assert.equal(order.pageName, page.name);
  assert.equal((await patchOrder(owner, order.id, "cancelled")).status, 200);
});
