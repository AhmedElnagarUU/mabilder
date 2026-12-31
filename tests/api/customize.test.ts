import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { DraftSummary } from "../../src/features/designs/types";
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
const content = { design, headline: "My own words", tagline: "", coverUrl: null };

type Saved = { draft: { id: string; previewPath: string } };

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

test("an ended trial cannot customize", async () => {
  await updateUser(owner, { $set: { createdAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000) } });
  assert.equal((await put(content)).status, 402);
});
