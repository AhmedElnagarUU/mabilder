import assert from "node:assert/strict";
import { test } from "node:test";
import { isInStore } from "../../src/features/shop/store-path";

test("the store menu opens on the pages of My store and nowhere else", () => {
  const paths = ["/shop/settings", "/shop/settings/general", "/shop/settings/seo", "/shop/settings/pixels", "/shop", "/shop/orders", "/shop/settings-old"];
  assert.deepEqual(paths.filter(isInStore), paths.slice(0, 4));
});
