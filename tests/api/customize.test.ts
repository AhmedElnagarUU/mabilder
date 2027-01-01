import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { storeKey } from "../../src/features/designs/look";
import { findCustomizing, saveCustomizing } from "../../src/features/designs/repository";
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

const publish = (body: unknown, cookie: string | undefined = owner.cookie) =>
  request("/api/designs/custom", { method: "POST", cookie, body });
const apply = (id: string, cookie = owner.cookie) => request(`/api/designs/${id}/apply`, { method: "POST", cookie });

async function publishOk(changes: object = {}): Promise<string> {
  const response = await publish({ ...content, ...changes });
  assert.equal(response.status, 200, await response.clone().text());
  return ((await response.json()) as { startedFrom: string }).startedFrom;
}

async function openPage(path: string, cookie: string | undefined = owner.cookie): Promise<string> {
  return (await request(path, { cookie })).text();
}

async function readStore(): Promise<Store> {
  return ((await (await request("/api/store", { cookie: owner.cookie })).json()) as { store: Store }).store;
}

async function listDrafts(): Promise<DraftSummary[]> {
  return ((await (await request("/api/designs", { cookie: owner.cookie })).json()) as { drafts: DraftSummary[] }).drafts;
}

test("only a signed-in owner with a store can customize", async () => {
  const stranger = await createOwner("Customize No Store");

  assert.equal((await request("/api/designs/custom", { method: "POST", body: content })).status, 401);
  assert.equal((await publish(content, stranger.cookie)).status, 404);
});

test("the store inside the page is only for its signed-in owner", async () => {
  const { name } = await readStore();

  assert.match(await openPage("/preview/customize"), new RegExp(name));
  assert.doesNotMatch(await openPage("/preview/customize", other.cookie), new RegExp(name));
  assert.doesNotMatch(await (await request("/preview/customize")).text(), new RegExp(name));
});

test("a wrong or unreadable design is refused with a reason", async () => {
  const unreadable = await publish({ ...content, design: { ...design, palette: { ...design.palette, ink: "#cccccc" } } });
  assert.equal(unreadable.status, 422);
  assert.equal(((await unreadable.json()) as { code: string }).code, "design_rejected");

  assert.equal((await publish({ ...content, design: { ...design, sections: [] } })).status, 400);
  assert.equal((await publish({ ...content, coverUrl: "javascript:alert(1)" })).status, 400);
  assert.equal((await publish({ ...content, logo: { ...logo, url: "data:image/svg+xml,x" } })).status, 400);
  assert.equal((await publish({ ...content, design: { ...design, sections: [{ type: "products", hidden: true }] } })).status, 400);
  assert.equal((await publish({ ...content, ownerId: "x" })).status, 400);
});

test("changes an older version kept on the server come back, and only for a store that still looks the same", async () => {
  const words = "Words to come back to";
  const store = await readStore();
  const own = { ...content, design, headline: words };
  await saveCustomizing({ ...own, storeId: store.id, idea: "", warnings: [], beforeName: "", style: null, accent: null }, storeKey(store));

  assert.match(await openPage("/en/shop/customize"), new RegExp(words));
  assert.doesNotMatch(await openPage("/en/shop/customize", other.cookie), new RegExp(words));
});

test("the owner puts the design on the store and can go back", async () => {
  const look = await publishOk();
  const store = await readStore();
  assert.deepEqual([store.design?.name, store.headline, store.design?.sections.length], ["My design", "My own words", 2]);
  assert.equal(look, storeKey(store));

  // Nothing unfinished is left on the server.
  assert.equal(await findCustomizing(store.id), null);

  const [before] = await listDrafts();
  assert.equal(before.beforeName, "My design");
  assert.equal((await apply(before.id, other.cookie)).status, 404);
  assert.equal((await apply(before.id)).status, 200);
  assert.deepEqual([(await readStore()).design, (await readStore()).style], [null, "noir"]);
});

test("a part that is switched off is kept but not shown, and the button has the seller's words", async () => {
  const sections: StoreDesign["sections"] = [{ type: "statement", text: "Kept for later", hidden: true }, { type: "products" }];
  await publishOk({ design: { ...design, button: "See the pieces", sections } });
  const page = await openPage("/preview/theme.now");

  assert.doesNotMatch(page, /Kept for later/);
  assert.match(page, /See the pieces/);
  assert.match(page, /data-part="1"/);
  assert.deepEqual((await readStore()).design?.sections, sections);
});

test("the logo goes on the store with Publish only, and other looks leave it alone", async () => {
  assert.equal((await readStore()).logo, null);
  await publishOk({ logo, headline: "With a logo" });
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
    await publishOk({ ...same, logo: next });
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
  await publishOk({ ...same, ending: own });
  assert.deepEqual((await readStore()).ending, own);

  const page = await (await request(`/store/${slug}`)).text();
  assert.match(before, /<p>Pay when your order arrives/);
  assert.doesNotMatch(page, /<p>Pay when your order arrives/);
  assert.match(page, /Two days in Giza/);
  assert.match(page, /data-tone="soft"/);
  assert.match(page, /href="https:\/\/www\.instagram\.com\/shoof\.shop"/);
  // A link to another site is never shown as Facebook.
  assert.doesNotMatch(page, /href="https:\/\/example\.com\/shoof"/);

  assert.equal((await publish({ ...same, ending: { ...own, footer: { ...own.footer, tone: "red" } } })).status, 400);
});

test("the top line and the WhatsApp links have the seller's words, or are left out", async () => {
  const start = await readStore();
  const own = structuredClone(start.ending);
  own.top.text = "New this week";
  own.menu.text = "Ask us anything";
  own.footer.whatsapp.hidden = true;

  const words = { headline: start.headline, tagline: start.tagline, coverUrl: start.coverUrl, logo: start.logo };
  await publishOk({ ...words, design: start.design ?? design, ending: own });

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

test("an ended trial cannot publish, and the page says so at once", async () => {
  await updateUser(owner, { $set: { createdAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000) } });
  assert.equal((await publish(content)).status, 402);
  assert.match(await openPage("/en/shop/customize"), /\\"ended\\":true/);
});
