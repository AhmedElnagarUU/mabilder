import assert from "node:assert/strict";
import { test } from "node:test";

// The code a customer's browser runs. zod is large, and only the server checks with it.
test("the cart and the pixels of a store do not load zod", async () => {
  await import("../../src/features/storefront/cart");
  await import("../../src/features/storefront/pixels/track");

  const loaded = Object.keys(require.cache).filter((file) => file.includes("/node_modules/zod/"));
  assert.deepEqual(loaded, []);
});
