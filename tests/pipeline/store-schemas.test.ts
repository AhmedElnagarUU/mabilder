import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { placeOrderSchema } from "../../src/features/orders/types";
import { productInputSchema } from "../../src/features/products/types";
import { createStoreSchema, updateStoreSchema } from "../../src/features/stores/types";
import { uploadRequestSchema } from "../../src/features/uploads/types";

const store = { name: "Nile", category: "fashion", locale: "en", currency: "EGP", whatsapp: "0100 123 4567", style: "pop" };
const product = { name: "Shirt", price: 100, stock: 0, photos: ["https://example.com/a.jpg"] };
const order = {
  requestId: randomUUID(),
  customer: { name: "Sara", phone: "01001234567", city: "Cairo", address: "12 Tahrir Street" },
  items: [{ productId: "p", quantity: 1 }],
  expectedTotal: 100,
};

test("ST-1: a new store needs every setting and cannot name its owner", () => {
  assert.equal(createStoreSchema.parse(store).whatsapp, "+201001234567");
  assert.ok(!createStoreSchema.safeParse({ ...store, ownerId: "someone" }).success);
  assert.ok(!createStoreSchema.safeParse({ ...store, whatsapp: "12" }).success);
});

test("ST-2: a chosen slug is 3 to 40 of a-z, 0-9 and dashes", () => {
  assert.equal(updateStoreSchema.parse({ slug: "My-Shop-1" }).slug, "my-shop-1");

  for (const slug of ["ab", "a".repeat(41), "a_b", "-abc", "متجر"]) {
    assert.ok(!updateStoreSchema.safeParse({ slug }).success, slug);
  }
});

test("PR-2: price, stock, photos and oldPrice rules", () => {
  assert.ok(productInputSchema.safeParse(product).success);

  for (const change of [{ price: 0 }, { stock: -1 }, { photos: [] }, { photos: ["javascript:alert(1)"] }, { oldPrice: 100 }, { name: " " }]) {
    assert.ok(!productInputSchema.safeParse({ ...product, ...change }).success, JSON.stringify(change));
  }

  assert.ok(productInputSchema.safeParse({ ...product, oldPrice: 101 }).success);
});

test("OR-5: 1 to 20 lines of quantity 1 to 10, and no prices from the browser", () => {
  assert.ok(placeOrderSchema.safeParse(order).success);

  const item = order.items[0];
  const invalid = [
    { items: [] },
    { items: Array(21).fill(item) },
    { items: [{ ...item, quantity: 0 }] },
    { items: [{ ...item, quantity: 11 }] },
    { items: [{ ...item, unitPrice: 1 }] },
    { requestId: "1" },
  ];

  for (const change of invalid) {
    assert.ok(!placeOrderSchema.safeParse({ ...order, ...change }).success, JSON.stringify(change));
  }
});

test("PR-1: a product photo upload names no site or store", () => {
  const upload = { slotId: "products", contentType: "image/png", size: 10 };

  assert.ok(uploadRequestSchema.safeParse(upload).success);
  assert.ok(!uploadRequestSchema.safeParse({ ...upload, slotId: "projects" }).success);
});
