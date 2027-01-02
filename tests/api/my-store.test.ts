import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import { addProduct, createOwner, createStore, patchStore, type Owner } from "./store-fixtures";

const pages = ["general", "themes", "pages", "shipping", "features", "seo", "pixels"];
let owner: Owner;

before(async () => {
  owner = await createOwner("My Store Owner");
  await createStore(owner, { name: "Page List Shop", style: "atelier" });
  await addProduct(owner);
});

after(disconnectFromDatabase);

async function open(path: string): Promise<string> {
  const response = await request(path, { cookie: owner.cookie });
  assert.equal(response.status, 200, path);
  return response.text();
}

// The side menu comes before <main>, so these are the links of the page itself.
function linksIn(page: string, start: string): string[] {
  const links = [...page.slice(page.indexOf("<main")).matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  return [...new Set(links)].filter((link) => link.startsWith(`${start}/settings/`) || link === `${start}/customize`);
}

test("My store starts with what the store is about and Customize, then lists every page of the store", async () => {
  for (const locale of ["en", "ar"]) {
    const start = `/${locale}/shop`;
    const links = linksIn(await open(`${start}/settings`), start);
    assert.deepEqual(links, [`${start}/settings/business`, `${start}/customize`, ...pages.map((name) => `${start}/settings/${name}`)]);
  }

  await Promise.all(["business", ...pages].map((name) => open(`/en/shop/settings/${name}`)));
});

test("the store can be viewed from My store only when customers can open it", async () => {
  const link = /href="[^"]*page-list-shop[^"]*"/;
  assert.doesNotMatch(await open("/en/shop/settings"), link);
  assert.equal((await patchStore(owner, { published: true })).status, 200);
  assert.match(await open("/en/shop/settings"), link);
});

test("the search page is called SEO in both languages", async () => {
  for (const locale of ["en", "ar"]) {
    assert.match(await open(`/${locale}/shop/settings/seo`), /<h1[^>]*>SEO<\/h1>/);
  }
});

test("changing what the store is about keeps the theme, the seller's own photo and words, the name and the link", async () => {
  const own = { headline: "My own title", tagline: "My own words", coverUrl: "https://uploads.test.local/stores/x/products/own.webp" };
  const before = (await (await patchStore(owner, own)).json()) as { store: Record<string, unknown> };
  const changed = await patchStore(owner, { category: "gifts" });
  assert.equal(changed.status, 200);
  const { store } = (await changed.json()) as { store: Record<string, unknown> };
  assert.deepEqual({ ...store, updatedAt: null }, { ...before.store, updatedAt: null, category: "gifts" });
  assert.match(await open("/en/shop/settings"), /Gifts/);
});
