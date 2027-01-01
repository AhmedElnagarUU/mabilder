// Delivery prices for each governorate, in the store's order form and on a landing page linked to it.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { pageOrderBody, postPageOrder, publishLinkedPage } from "./landing-page-fixtures";
import { addProduct, createOwner, createStore, listOrders, orderBody, patchStore, postOrder, publish, readCode, type Owner } from "./store-fixtures";

const PRICE = 25_000;
const shipping = { byPlace: true, prices: { cairo: 4_000, aswan: null }, freeFrom: PRICE * 3, days: "2-4" };
const customer = { name: "Sara Ali", phone: "01001234567", city: "Nasr City", address: "12 Tahrir Street" };

let owner: Owner;
let slug = "";
let productId = "";

before(async () => {
  owner = await createOwner("Shipping Owner");
  slug = (await createStore(owner)).slug;
  productId = (await addProduct(owner)).id;
  assert.equal((await patchStore(owner, { deliveryFee: 6_000, shipping })).status, 200);
  await publish(owner);
});

after(disconnectFromDatabase);

function order(governorate: string | null, quantity: number, total: number): Promise<Response> {
  return postOrder(slug, orderBody([{ productId, quantity, size: null }], total, { customer: { ...customer, governorate } }));
}

test("an order pays the price of its governorate, and keeps its name", async () => {
  assert.equal((await order("cairo", 1, PRICE + 4_000)).status, 201);
  const [saved] = await listOrders(owner);
  assert.deepEqual([saved.customer.governorate, saved.deliveryFee], ["cairo", 4_000]);

  // No price of its own: the price everywhere.
  assert.equal((await order("giza", 1, PRICE + 6_000)).status, 201);
  assert.equal(await readCode(await order("giza", 1, PRICE + 4_000)), "price_changed");
  assert.equal((await order("giza", 3, PRICE * 3)).status, 201);
});

test("an order without a governorate, or from one that is off, is refused", async () => {
  for (const governorate of [null, "aswan", "atlantis"]) {
    const response = await order(governorate, 1, PRICE + 6_000);
    assert.equal(response.status, 400);
    const { errors } = (await response.json()) as { errors: { path: string }[] };
    assert.equal(errors[0].path, "customer.governorate");
  }
});

test("wrong shipping is refused and changes nothing", async () => {
  for (const wrong of [{ ...shipping, prices: { cairo: -1 } }, { ...shipping, prices: { atlantis: 5 } }, { ...shipping, freeFrom: 0 }, { ...shipping, days: "9" }]) {
    assert.equal((await patchStore(owner, { shipping: wrong })).status, 400);
  }

  assert.equal((await order("cairo", 1, PRICE + 4_000)).status, 201);
});

test("a linked landing page uses the same prices", async () => {
  const page = await publishLinkedPage(owner, productId);

  const send = (governorate: string | null, total: number) =>
    postPageOrder(page.slug, pageOrderBody(total, { customer: { ...customer, governorate } }));

  assert.equal((await send("cairo", PRICE + 4_000)).status, 201);
  assert.equal((await send(null, PRICE + 4_000)).status, 400);
});
