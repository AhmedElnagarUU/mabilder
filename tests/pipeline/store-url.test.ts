import assert from "node:assert/strict";
import { test } from "node:test";

type StoreUrl = typeof import("../../src/features/stores/store-url");

const modulePath = "../../src/features/stores/store-url";

// The stores domain is read when the module loads, so each case loads it again.
function load(domain: string): StoreUrl {
  process.env.NEXT_PUBLIC_STORES_DOMAIN = domain;
  process.env.NEXT_PUBLIC_APP_URL = "https://bochke.example/";
  delete require.cache[require.resolve(modulePath)];
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require(modulePath) as StoreUrl;
}

test("ST-2: reserved names can never be a store address", () => {
  const { isReservedSlug } = load("");

  for (const slug of ["www", "admin", "api", "shop", "store", "image", "mail"]) {
    assert.ok(isReservedSlug(slug), slug);
  }

  assert.ok(!isReservedSlug("nile-threads"));
});

test("ST-3: without a stores domain a store lives under /store/<slug>", () => {
  const { storeUrl, storeBasePath, slugFromHost } = load("");

  assert.equal(storeUrl("nile"), "https://bochke.example/store/nile");
  assert.equal(storeBasePath("nile"), "/store/nile");
  assert.equal(slugFromHost("nile.bochke.example"), null);
});

test("ST-2: with a stores domain the slug is the subdomain", () => {
  const { storeUrl, storeBasePath, slugFromHost } = load("stores.example");

  assert.equal(storeUrl("nile"), "https://nile.stores.example");
  assert.equal(storeBasePath("nile"), "");
  assert.equal(slugFromHost("Nile.Stores.Example"), "nile");

  for (const host of ["stores.example", "www.stores.example", "a.b.stores.example", "nile.other.example", null]) {
    assert.equal(slugFromHost(host), null, String(host));
  }
});

test("only www of the stores domain moves to the app's address", () => {
  const { isWwwHost } = load("stores.example");

  assert.ok(isWwwHost("WWW.stores.example"));
  assert.ok(!isWwwHost("stores.example") && !isWwwHost("nile.stores.example") && !isWwwHost(null));
  assert.ok(!load("").isWwwHost("www."));
});
