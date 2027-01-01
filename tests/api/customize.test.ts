import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { readyEnding } from "../../src/features/stores/ending";
import type { DraftSummary } from "../../src/features/designs/types";
import type { StoreLogo } from "../../src/features/stores/logo";
import type { StoreDesign } from "../../src/features/stores/design";
import { readyDesigns } from "../../src/features/stores/ready-designs";
import type { Store } from "../../src/features/stores/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import { addProduct, createOwner, createStore, updateUser, type Owner } from "./store-fixtures";

// A ready look in other colours: refused from an agent, but the seller's own choice here.
const design: StoreDesign = {
  ...readyDesigns.linen.design,
  name: "My design",
  palette: { background: "#eef1ea", ink: "#14211b", accent: "#2f5d46", soft: "#e2e7dd" },
  sections: [{ type: "statement", text: "Made by hand in Cairo" }, { type: "products" }],
};
const content = { design, headline: "My own words", tagline: "", coverUrl: null, logo: null, ending: readyEnding };
const logo: StoreLogo = { url: "https://example.com/logo.png", width: 400, height: 100, size: "large", color: "#1c3a2b", plate: false };

type Saved = { draft: { id: string; previewPath: string; nowPath: string } };

let owner: Owner;
let other: Owner;

before(async () => {
  owner = await createOwner("Customize Owner A");
  other = await createOwner("Customize Owner B");
  await createStore(owner, { style: "noir" });
  await createStore(other);
  await addProduct(owner);
});

after(disconnectFromDatabase);

const put = (body: unknown, cookie: string | undefined = owner.cookie) =>
  request("/api/designs/custom", { method: "PUT", cookie, body });
const apply = (id: string, cookie = owner.cookie) => request(`/api/designs/${id}/apply`, { method: "POST", cookie });

async function save(changes: object = {}): Promise<Saved["draft"]> {
  const response = await put({ ...content, ...changes });
  assert.equal(response.status, 200);
  return ((await response.json()) as Saved).draft;
}

async function readStore(): Promise<Store> {
  return ((await (await request("/api/store", { cookie: owner.cookie })).json()) as { store: Store }).store;
}

async function listDrafts(): Promise<DraftSummary[]> {
  return ((await (await request("/api/designs", { cookie: owner.cookie })).json()) as { drafts: DraftSummary[] }).drafts;
}

test("only a signed-in owner with a store can customize", async () => {
  const stranger = await createOwner("Customize No Store");

  assert.equal((await request("/api/designs/custom", { method: "PUT", body: content })).status, 401);
  assert.equal((await put(content, stranger.cookie)).status, 404);
});

test("changes go to one working draft with a preview, and the store stays as it was", async () => {
  const [first, second] = await Promise.all([save(), save()]);
  const third = await save({ headline: "Other words" });

  assert.deepEqual([second, third], [first, first]);
  const page = await (await request(first.previewPath)).text();
  assert.match(page, /Other words/);
  assert.match(page, /Made by hand in Cairo/);
  assert.match(page, /--s-bg:#eef1ea/);
  assert.equal((await readStore()).design, null);
  assert.deepEqual(await listDrafts(), []);
});

test("a wrong or unreadable design is refused with a reason", async () => {
  const unreadable = await put({ ...content, design: { ...design, palette: { ...design.palette, ink: "#cccccc" } } });
  assert.equal(unreadable.status, 422);
  assert.equal(((await unreadable.json()) as { code: string }).code, "design_rejected");

  assert.equal((await put({ ...content, design: { ...design, sections: [] } })).status, 400);
  assert.equal((await put({ ...content, coverUrl: "javascript:alert(1)" })).status, 400);
  assert.equal((await put({ ...content, logo: { ...logo, url: "data:image/svg+xml,x" } })).status, 400);
  assert.equal((await put({ ...content, design: { ...design, sections: [{ type: "products", hidden: true }] } })).status, 400);
  assert.equal((await put({ ...content, ownerId: "x" })).status, 400);
});

test("the customize page starts from the store and brings back unfinished changes", async () => {
  await save({ headline: "Words to come back to" });
  const page = await (await request("/en/shop/customize", { cookie: owner.cookie })).text();
  assert.match(page, /Words to come back to/);
  assert.match(page, />We kept the changes/);

  const fresh = await (await request("/en/shop/customize", { cookie: other.cookie })).text();
  assert.doesNotMatch(fresh, />We kept the changes|Words to come back to/);
});

test("the owner puts the design on the store and can go back", async () => {
  const { id } = await save();
  assert.equal((await apply(id, other.cookie)).status, 404);
  assert.equal((await apply(id)).status, 200);

  const store = await readStore();
  assert.deepEqual([store.design?.name, store.headline, store.design?.sections.length], ["My design", "My own words", 2]);

  const [before] = await listDrafts();
  assert.equal(before.beforeName, "My design");

  const page = await (await request("/en/shop/customize", { cookie: owner.cookie })).text();
  assert.doesNotMatch(page, />We kept the changes/);

  assert.equal((await apply(before.id)).status, 200);
  assert.deepEqual([(await readStore()).design, (await readStore()).style], [null, "noir"]);
});

test("a part that is switched off is kept but not shown, and the button has the seller's words", async () => {
  const sections: StoreDesign["sections"] = [{ type: "statement", text: "Kept for later", hidden: true }, { type: "products" }];
  const { id, previewPath, nowPath } = await save({ design: { ...design, button: "See the pieces", sections } });
  const page = await (await request(previewPath)).text();

  assert.doesNotMatch(page, /Kept for later/);
  assert.match(page, /See the pieces/);
  assert.match(page, /data-part="1"/);
  assert.doesNotMatch(await (await request(nowPath)).text(), /See the pieces/);

  assert.equal((await apply(id)).status, 200);
  assert.deepEqual((await readStore()).design?.sections, sections);
});

test("the logo goes on the store with Publish only, and other looks leave it alone", async () => {
  const { id, previewPath, nowPath } = await save({ logo, headline: "With a logo" });
  assert.match(await (await request(previewPath)).text(), /logo\.png/);
  assert.doesNotMatch(await (await request(nowPath)).text(), /logo\.png/);
  assert.equal((await readStore()).logo, null);

  assert.equal((await apply(id)).status, 200);
  assert.deepEqual((await readStore()).logo, logo);

  const earlier = (await listDrafts()).find((draft) => !draft.inUse);
  assert.ok(earlier);
  assert.equal((await apply(earlier.id)).status, 200);
  assert.deepEqual((await readStore()).logo, logo);

  // The store settings cannot change it.
  assert.equal((await request("/api/store", { method: "PATCH", cookie: owner.cookie, body: { logo: null } })).status, 400);
});

test("a new logo alone is published too, and a long one gives the browser a letter", async () => {
  await request("/api/store", { method: "PATCH", cookie: owner.cookie, body: { published: true } });
  const { slug } = await readStore();
  const start = await readStore();
  const same = { design: start.design ?? design, headline: start.headline, tagline: start.tagline, coverUrl: start.coverUrl, ending: start.ending };

  for (const next of [logo, { ...logo, size: "small" as const }]) {
    assert.equal((await apply((await save({ ...same, logo: next })).id)).status, 200);
    assert.deepEqual((await readStore()).logo, next);
  }

  const page = await (await request(`/store/${slug}`)).text();
  assert.match(page, /<img[^>]+logo\.png/);
  assert.match(page, /rel="icon" href="data:image\/svg\+xml/);
});

test("the ordering help and the footer are the seller's own after a publish", async () => {
  const start = await readStore();
  const { slug } = start;
  const same = { design: start.design ?? design, headline: start.headline, tagline: start.tagline, coverUrl: start.coverUrl, logo: start.logo };
  const own = structuredClone(readyEnding);
  own.notes.delivery.text = "Two days in Giza";
  own.notes.payment.hidden = true;
  own.footer = { ...own.footer, tone: "soft", about: "Made by hand in Giza", instagram: "@shoof.shop", facebook: "https://example.com/shoof" };

  // Without products the home page only says that the store opens soon.
  await addProduct(owner, { name: "Honey lens" });

  const before = await (await request(`/store/${slug}`)).text();
  const saved = await save({ ...same, ending: own });
  assert.doesNotMatch(await (await request(`/store/${slug}`)).text(), /Made by hand in Giza/);
  assert.match(await (await request(saved.previewPath)).text(), /Made by hand in Giza/);

  assert.equal((await apply(saved.id)).status, 200);
  assert.deepEqual((await readStore()).ending, own);

  const page = await (await request(`/store/${slug}`)).text();
  assert.match(before, /<p>Pay when your order arrives/);
  assert.doesNotMatch(page, /<p>Pay when your order arrives/);
  assert.match(page, /Two days in Giza/);
  assert.match(page, /data-tone="soft"/);
  assert.match(page, /href="https:\/\/www\.instagram\.com\/shoof\.shop"/);
  // A link to another site is never shown as Facebook.
  assert.doesNotMatch(page, /href="https:\/\/example\.com\/shoof"/);

  assert.equal((await put({ ...same, ending: { ...own, footer: { ...own.footer, tone: "red" } } })).status, 400);
});

test("the top line and the WhatsApp links have the seller's words, or are left out", async () => {
  const start = await readStore();
  const own = structuredClone(start.ending);
  own.top.text = "New this week";
  own.menu.text = "Ask us anything";
  own.footer.whatsapp.hidden = true;

  const words = { headline: start.headline, tagline: start.tagline, coverUrl: start.coverUrl, logo: start.logo };
  const { id } = await save({ ...words, design: start.design ?? design, ending: own });
  assert.equal((await apply(id)).status, 200);

  const page = await (await request(`/store/${start.slug}`)).text();
  assert.match(page, /<p class="hd-news"><span>New this week<\/span><\/p>/);
  assert.match(page, /class="s-menu-contact">Ask us anything/);
  assert.doesNotMatch(page, />WhatsApp<\/a>/);

  const off = await request("/api/store", { method: "PATCH", cookie: owner.cookie, body: { showTopLine: false } });
  const { store } = (await off.json()) as { store: Store };
  // Hidden only: the words wait for when it is shown again.
  assert.deepEqual(store.ending, { ...own, top: { hidden: true, text: "New this week" } });
  assert.doesNotMatch(await (await request(`/store/${start.slug}`)).text(), /hd-news/);
});

test("an ended trial cannot customize", async () => {
  await updateUser(owner, { $set: { createdAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000) } });
  assert.equal((await put(content)).status, 402);
});
