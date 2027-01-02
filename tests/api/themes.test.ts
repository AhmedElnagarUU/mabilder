import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { DraftSummary } from "../../src/features/designs/types";
import { offeredStyles, type Store } from "../../src/features/stores/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import { addProduct, createOwner, createStore, patchStore, updateUser, type Owner } from "./store-fixtures";

let owner: Owner;
let other: Owner;

before(async () => {
  owner = await createOwner("Theme Owner A");
  other = await createOwner("Theme Owner B");
  await createStore(owner, { style: "atelier" });
  await createStore(other, { name: "Very Secret Other Shop" });
  await addProduct(owner, { name: "Blue Scarf" });
  assert.equal((await patchStore(owner, { accent: "#123456", headline: "Clothes for every day" })).status, 200);
});

after(disconnectFromDatabase);

const use = (body: unknown, cookie?: string) => request("/api/designs/theme", { method: "POST", cookie, body });
const goBack = (id: string) => request(`/api/designs/${id}/apply`, { method: "POST", cookie: owner.cookie });

async function readStore(): Promise<Store> {
  return ((await (await request("/api/store", { cookie: owner.cookie })).json()) as { store: Store }).store;
}

async function open(path: string, cookie?: string): Promise<string> {
  return (await request(`/preview/${path}`, { cookie })).text();
}

test("every theme shows the signed-in seller's own unpublished store, and changes nothing", async () => {
  const earlier = await readStore();
  const pages = await Promise.all(offeredStyles.map((style) => open(`theme.${style}`, owner.cookie)));

  pages.forEach((page, index) => {
    assert.match(page, /Clothes for every day/, offeredStyles[index]);
    assert.match(page, /Blue Scarf/, offeredStyles[index]);
    assert.doesNotMatch(page, /#123456/, offeredStyles[index]);
  });
  assert.match(pages[offeredStyles.indexOf("night")], /--s-bg:#0e152c/);
  assert.match(await open("theme.now", owner.cookie), /#123456/);
  assert.match(await open("theme.now.picture", owner.cookie), /Clothes for every day/);
  assert.deepEqual(await readStore(), earlier);
});

test("a theme preview opens for nobody else", async () => {
  assert.doesNotMatch(await open("theme.night"), /Clothes for every day/);
  const theirs = await open("theme.night", other.cookie);
  assert.match(theirs, /Very Secret Other Shop/);
  assert.doesNotMatch(theirs, /Clothes for every day/);
  assert.doesNotMatch(await open("theme.unknown", owner.cookie), /Clothes for every day/);
});

test("the example of a theme opens for everybody and shows nothing of a seller", async () => {
  const pages = await Promise.all(offeredStyles.map((style) => open(`theme.${style}.example-en`, owner.cookie)));

  pages.forEach((page, index) => {
    assert.match(page, /class="[^"]*s-/, offeredStyles[index]);
    assert.doesNotMatch(page, /Blue Scarf|Clothes for every day|wa\.me|noscript><img/, offeredStyles[index]);
  });
  assert.match(pages[offeredStyles.indexOf("pearl")], /Lulu/);
  assert.match(await open("theme.pearl.example-ar"), /لولو/);
  assert.match(await open("theme.pearl.example-en/p/example-pinkRing"), /Pink stone ring/);
});

test("the review of a theme opens in both languages, and tells when the store already uses it", async () => {
  const review = (path: string, cookie?: string) => request(`/${path}`, { cookie });
  const night = await (await review("en/shop/settings/themes/night", owner.cookie)).text();
  assert.match(night, /With my products/);
  assert.match(night, /Use this theme/);
  assert.match(await (await review("en/shop/settings/themes/atelier", owner.cookie)).text(), /In use now/);
  assert.match(await (await review("ar/shop/settings/themes/night", owner.cookie)).text(), /بمنتجاتي/);
  assert.equal((await review("en/shop/settings/themes/linen", owner.cookie)).status, 404);
  const signedOut = await review("en/shop/settings/themes/night");
  assert.equal(signedOut.status, 307);
  assert.match(signedOut.headers.get("location") ?? "", /sign-in/);
});

test("the Themes page opens each review in a new tab, and tells of a theme only when it is used", async () => {
  const page = async (query = "") => (await request(`/en/shop/settings/themes${query}`, { cookie: owner.cookie })).text();
  const html = await page();

  for (const style of offeredStyles) {
    const links = html.match(new RegExp(`<a [^>]*href="/en/shop/settings/themes/${style}"[^>]*>`, "g")) ?? [];
    assert.equal(links.length, 2, style);
    assert.ok(links.every((link) => link.includes('target="_blank"')), style);
  }

  assert.match(await page("?used=atelier&before=x"), /Your store now uses Atelier/);
  assert.doesNotMatch(await page("?used=night&before=x"), /Your store now uses Night/);
});

test("a new product is in the preview at once", async () => {
  await addProduct(owner, { name: "Green Hat" });
  assert.match(await open("theme.night", owner.cookie), /Green Hat/);
});

test("only a signed-in seller uses a theme, and only one that is offered", async () => {
  assert.equal((await use({ style: "night" })).status, 401);

  for (const body of [{}, { style: "linen" }, { style: "unknown" }, { style: "night", headline: "x" }]) {
    assert.equal((await use(body, owner.cookie)).status, 400);
  }
});

test("using a theme keeps the words, and going back brings the old look with its colour", async () => {
  const earlier = await readStore();
  const response = await use({ style: "night" }, owner.cookie);
  assert.equal(response.status, 200);
  const { beforeId } = (await response.json()) as { beforeId: string };

  const used = await readStore();
  assert.deepEqual(
    { ...used, updatedAt: null },
    { ...earlier, style: "night", accent: null, updatedAt: null },
  );

  // A second press changes nothing and saves nothing.
  assert.deepEqual(await (await use({ style: "night" }, owner.cookie)).json(), { beforeId: null });
  const listed = await request("/api/designs", { cookie: owner.cookie });
  const { drafts } = (await listed.json()) as { drafts: DraftSummary[] };
  assert.deepEqual(drafts.map(({ id, style }) => ({ id, style })), [{ id: beforeId, style: "atelier" }]);

  assert.equal((await goBack(beforeId)).status, 200);
  const back = await readStore();
  assert.equal(back.style, "atelier");
  assert.equal(back.accent, "#123456");
});

test("a seller whose plan ended cannot use a theme", async () => {
  await updateUser(owner, { $set: { createdAt: new Date("2020-01-01") } });
  const response = await use({ style: "night" }, owner.cookie);
  assert.equal(response.status, 402);
  assert.equal(((await response.json()) as { code: string }).code, "subscription_required");
});
