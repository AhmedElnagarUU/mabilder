import assert from "node:assert/strict";
import { test } from "node:test";
import { crumbKey } from "../../src/features/shop/page-names";
import { isInStore } from "../../src/features/shop/store-path";

test("the store menu opens on the pages of My store and nowhere else", () => {
  const paths = ["/shop/settings", "/shop/settings/general", "/shop/settings/seo", "/shop/settings/pixels", "/shop", "/shop/orders", "/shop/settings-old"];
  assert.deepEqual(paths.filter(isInStore), paths.slice(0, 4));
});

test("the header names the open page, also for a page inside another one", () => {
  assert.equal(crumbKey("/shop"), "shop.nav.home");
  assert.equal(crumbKey("/shop/products/abc"), "shop.nav.products");
  assert.equal(crumbKey("/shop/products/new"), "shop.nav.addProduct");
  assert.equal(crumbKey("/shop/settings/seo"), "shop.nav.seo");
  assert.equal(crumbKey("/billing"), "billing.breadcrumb");
});
