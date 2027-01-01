import assert from "node:assert/strict";
import { test } from "node:test";
import { priceOrder, quantitiesByProduct, type PricingProduct } from "../../src/features/orders/pricing";
import { nextStatuses } from "../../src/features/orders/types";

const shirt: PricingProduct = { id: "shirt", name: "Shirt", price: 20_000, sizes: ["S", "M"], photos: ["https://example.com/s.jpg"] };
const bag: PricingProduct = { id: "bag", name: "Bag", price: 15_000, sizes: [], photos: ["https://example.com/b.jpg", "https://example.com/c.jpg"] };

function line(productId: string, quantity: number, size: string | null = null) {
  return { productId, quantity, size };
}

test("OR-1: prices, subtotal, delivery fee and total come from the stored products", () => {
  const result = priceOrder([line("shirt", 2, "S"), line("bag", 1)], [shirt, bag], () => 5_000);

  assert.ok(result.ok);
  assert.equal(result.subtotal, 55_000);
  assert.equal(result.total, 60_000);
  assert.deepEqual(result.items[1], {
    productId: "bag", name: "Bag", photo: "https://example.com/b.jpg", size: null, unitPrice: 15_000, quantity: 1,
  });
});

test("OR-4: a size is required and must be one of the sizes; a sizeless product drops it", () => {
  for (const size of [null, "", "XL"]) {
    const result = priceOrder([line("shirt", 1, size)], [shirt], () => 0);
    assert.ok(!result.ok && result.code === "invalid_request", String(size));
  }

  const result = priceOrder([line("bag", 1, "M")], [bag], () => 0);
  assert.ok(result.ok);
  assert.equal(result.items[0].size, null);
});

test("OR-5: duplicate lines merge and the merged quantity is still at most 10", () => {
  const merged = priceOrder([line("shirt", 4, "S"), line("shirt", 6, "S"), line("shirt", 1, "M")], [shirt], () => 0);
  assert.ok(merged.ok);
  assert.deepEqual(merged.items.map((item) => [item.size, item.quantity]), [["S", 10], ["M", 1]]);
  assert.deepEqual([...quantitiesByProduct(merged.items)], [["shirt", 11]]);

  const tooMany = priceOrder([line("shirt", 6, "S"), line("shirt", 5, "S")], [shirt], () => 0);
  assert.ok(!tooMany.ok && tooMany.code === "invalid_request");
});

test("PR-3: a hidden or missing product is out_of_stock with its id", () => {
  const result = priceOrder([line("bag", 1), line("gone", 1), line("gone", 2)], [bag], () => 0);

  assert.deepEqual(result, { ok: false, code: "out_of_stock", productIds: ["gone"] });
});

test("OR-6: only the listed status moves exist", () => {
  assert.deepEqual(nextStatuses, {
    new: ["confirmed", "cancelled"],
    confirmed: ["shipped", "cancelled"],
    shipped: ["delivered", "cancelled"],
    delivered: [],
    cancelled: [],
  });
});
