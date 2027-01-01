import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addLine,
  cartTotals,
  countItems,
  dropMissing,
  parseCart,
  type CartLine,
  type CartProduct,
} from "../../src/features/storefront/cart";

const shirt: CartProduct = { id: "shirt", name: "Shirt", price: 25000, photos: [], sizes: ["S", "M"], soldOut: false };
const cream: CartProduct = { id: "cream", name: "Cream", price: 9000, photos: [], sizes: [], soldOut: false };
const line = (productId: string, size: string | null, quantity: number): CartLine => ({ productId, size, quantity });

test("adding the same product and size merges the lines", () => {
  const lines = addLine(addLine([], line("shirt", "M", 2)), line("shirt", "M", 3));

  assert.deepEqual(lines, [line("shirt", "M", 5)]);
  assert.equal(addLine(lines, line("shirt", "S", 1)).length, 2);
});

test("a line never goes above 10 and a cart never above 20 lines", () => {
  assert.equal(addLine([line("cream", null, 8)], line("cream", null, 8))[0].quantity, 10);

  const full = Array.from({ length: 20 }, (_, index) => line(`p${index}`, null, 1));
  assert.equal(addLine(full, line("extra", null, 1)).length, 20);
});

test("broken storage gives an empty cart and bad lines are skipped", () => {
  for (const raw of [null, "", "{oops", "42", '{"a":1}']) {
    assert.deepEqual(parseCart(raw), []);
  }

  const raw = JSON.stringify([null, { productId: "cream" }, { ...line("cream", null, 2), price: 1 }]);
  assert.deepEqual(parseCart(raw), [line("cream", null, 2)]);
});

test("lines for missing products or sizes are dropped", () => {
  const lines = [line("shirt", "M", 1), line("shirt", "XL", 1), line("shirt", null, 1), line("gone", null, 1)];

  assert.deepEqual(dropMissing(lines, [shirt, cream]), [line("shirt", "M", 1)]);
});

test("totals use current prices, add delivery and skip sold-out products", () => {
  const lines = [line("shirt", "M", 2), line("cream", null, 1)];

  assert.deepEqual(cartTotals(lines, [shirt, cream], () => 5000), { subtotal: 59000, delivery: 5000, total: 64000 });
  assert.equal(cartTotals(lines, [shirt, { ...cream, soldOut: true }], () => 0).total, 50000);
  // No place is chosen yet, so delivery is not in the total.
  assert.deepEqual(cartTotals(lines, [shirt, cream], () => null), { subtotal: 59000, delivery: null, total: 59000 });
  assert.equal(countItems(lines), 3);
});
