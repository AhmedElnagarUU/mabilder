import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { DraftSummary } from "../../src/features/designs/types";
import type { StoreDesign } from "../../src/features/stores/design";
import type { Store } from "../../src/features/stores/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { baseUrl, call, connect, refused, succeed } from "./agent-client";
import { request } from "./client";
import { addProduct, createOwner, createStore, patchStore, publish, updateUser, type Owner } from "./store-fixtures";

const design: StoreDesign = {
  name: "Harbour",
  palette: { background: "#eef1ea", ink: "#14211b", accent: "#2f5d46", soft: "#e2e7dd" },
  fonts: "clean",
  header: "classic",
  hero: "editorial",
  categories: "tiles",
  cards: "clean",
  grid: "lead",
  photoRatio: "portrait",
  corners: "soft",
  spacing: "normal",
  photoFit: "fill",
  sections: [{ type: "products" }],
};

let owner: Owner;
let other: Owner;
let token: string;
let guideCode: string;
let firstDraft: string;

before(async () => {
  owner = await createOwner("Design Owner A");
  other = await createOwner("Design Owner B");
  await createStore(owner, { style: "noir" });
  await createStore(other, { name: "Very Secret Other Shop" });
  await addProduct(owner);
  assert.equal((await patchStore(owner, { accent: "#123456", headline: "Old headline", tagline: "Old line" })).status, 200);
  token = (await connect(owner)).access_token;
});

after(disconnectFromDatabase);

const draftArgs = (changes: Record<string, unknown> = {}) => ({
  guide_code: guideCode,
  idea: "The blue gate of the old harbour workshop.",
  design,
  headline: "Cloth from the harbour",
  ...changes,
});

async function readStore(who: Owner = owner): Promise<Store> {
  return ((await (await request("/api/store", { cookie: who.cookie })).json()) as { store: Store }).store;
}

async function listDrafts(): Promise<DraftSummary[]> {
  const response = await request("/api/designs", { cookie: owner.cookie });
  assert.equal(response.status, 200);
  return ((await response.json()) as { drafts: DraftSummary[] }).drafts;
}

const apply = (id: string, cookie?: string) => request(`/api/designs/${id}/apply`, { method: "POST", cookie });
const remove = (id: string, cookie?: string) => request(`/api/designs/${id}`, { method: "DELETE", cookie });

async function preview(path: string): Promise<{ status: number; text: string }> {
  const response = await request(path);
  return { status: response.status, text: await response.text() };
}

test("a draft cannot be saved without the guide", async () => {
  const guide = await succeed(token, "get_design_guide");
  guideCode = guide.guide_code;
  assert.ok(guideCode);
  assert.equal(guide.facts.products.length, 1);
  assert.ok(!JSON.stringify(guide).includes(owner.id));

  await refused(token, "save_design_draft", draftArgs({ guide_code: undefined }), /guide_code/);
  await refused(token, "save_design_draft", draftArgs({ guide_code: "000000000000" }), /get_design_guide/);
  assert.deepEqual(await listDrafts(), []);
});

test("a refused design lists everything to fix at once", async () => {
  const bad = { ...design, palette: { ...design.palette, ink: "#999999" }, grid: "rail" };
  const reply = await call(token, "save_design_draft", draftArgs({ design: bad, headline: "The best prices" }));

  assert.ok(reply.isError);
  for (const part of [/design\.palette\.ink/, /design\.grid/, /headline/]) {
    assert.match(reply.content[0].text, part);
  }
});

test("a saved draft has a preview, even unpublished, and leaves the store as it was", async () => {
  const saved = await succeed(token, "save_design_draft", draftArgs());
  firstDraft = saved.draft_id;
  assert.ok((saved.preview_url as string).startsWith(`${baseUrl()}/preview/`));

  const page = await preview(new URL(saved.preview_url).pathname);
  assert.equal(page.status, 200);
  assert.match(page.text, /Cloth from the harbour/);
  assert.match(page.text, /--s-bg:#eef1ea/);
  assert.equal((await readStore()).design, null);
});

test("another seller cannot see, apply or delete a draft", async () => {
  assert.equal((await apply(firstDraft)).status, 401);
  assert.equal((await apply(firstDraft, other.cookie)).status, 404);
  assert.equal((await remove(firstDraft, other.cookie)).status, 404);
  assert.equal((await apply("not-an-id", owner.cookie)).status, 404);
  assert.equal((await remove("not-an-id", owner.cookie)).status, 404);

  const listed = await request("/api/designs", { cookie: other.cookie });
  assert.deepEqual(await listed.json(), { drafts: [] });
});

test("applying twice at once keeps one earlier look, and undo brings it back exactly", async () => {
  await refused(token, "apply_design", { draft_id: firstDraft }, /seller_approved/);

  const responses = await Promise.all([apply(firstDraft, owner.cookie), apply(firstDraft, owner.cookie)]);
  assert.deepEqual(responses.map((response) => response.status), [200, 200]);
  await succeed(token, "apply_design", { draft_id: firstDraft, seller_approved: true });

  assert.equal((await readStore()).design?.name, "Harbour");
  assert.equal((await succeed(token, "get_store")).store.design, "Harbour");

  const drafts = await listDrafts();
  const before = drafts.filter((draft) => draft.beforeName === "Harbour");
  assert.equal(before.length, 1);
  assert.deepEqual([drafts.length, drafts.find((draft) => draft.id === firstDraft)?.inUse], [2, true]);
  assert.match((await preview(before[0].previewPath)).text, /--s-bg:#12100e/);

  assert.equal((await apply(before[0].id, owner.cookie)).status, 200);
  const store = await readStore();
  assert.deepEqual(
    [store.design, store.style, store.accent, store.headline, store.tagline, store.coverUrl],
    [null, "noir", "#123456", "Old headline", "Old line", null],
  );
});

test("a look too close to another published store is refused without naming it", async () => {
  await addProduct(other);
  await publish(other);
  const theirs = await connect(other);
  const guide = await succeed(theirs.access_token, "get_design_guide");
  const palette = { ...design.palette, accent: "#8e1537" };
  const moved = { ...design, palette, fonts: "tech", header: "boxed", grid: "large", cards: "framed" };
  const saved = await succeed(theirs.access_token, "save_design_draft", draftArgs({ guide_code: guide.guide_code, design: moved }));
  assert.equal((await apply(saved.draft_id, other.cookie)).status, 200);

  const reply = await call(token, "save_design_draft", draftArgs({ design: moved }));
  assert.ok(reply.isError);
  assert.match(reply.content[0].text, /Too close/);
  assert.doesNotMatch(reply.content[0].text, /Secret/);
});

test("a small change keeps the rest of the look and waits for the seller", async () => {
  const now = await succeed(token, "get_design");
  assert.deepEqual([now.design.palette.accent, now.headline], ["#123456", "Old headline"]);

  const saved = await succeed(token, "change_design", { note: "A green button.", design: { palette: { accent: "#7fa08c" } } });
  assert.equal((await readStore()).design, null);
  await succeed(token, "apply_design", { draft_id: saved.draft_id, seller_approved: true });

  const after = await succeed(token, "get_design");
  assert.deepEqual(after, { ...now, design: { ...now.design, palette: { ...now.design.palette, accent: "#7fa08c" } } });

  await refused(token, "change_design", { note: "Grey words.", design: { palette: { ink: after.design.palette.background } } }, /palette\.ink/);
  await refused(token, "change_design", { note: "A claim.", headline: "The best prices" }, /headline/);
  await refused(token, "change_design", { note: "All new.", design: { fonts: "tech", header: "boxed", cards: "framed", corners: "round" } }, /more than 3/);
  await refused(token, "change_design", { note: "Unknown.", design: { font: "tech" } }, /Invalid/);

  const before = (await listDrafts()).find((draft) => draft.beforeName);
  assert.equal((await apply(before?.id ?? "", owner.cookie)).status, 200);
  assert.deepEqual([(await readStore()).design, (await readStore()).accent], [null, "#123456"]);
});

test("only the newest 12 drafts are kept, and an owner can delete one", async () => {
  let newest = "";

  for (let index = 0; index < 13; index += 1) {
    newest = (await succeed(token, "save_design_draft", draftArgs())).draft_id;
  }

  const drafts = await listDrafts();
  assert.deepEqual([drafts.length, drafts[0].id], [12, newest]);
  assert.equal((await remove(newest, owner.cookie)).status, 200);
  assert.equal((await listDrafts()).length, 11);
});

test("an ended trial can neither save nor apply", async () => {
  const [draft] = await listDrafts();
  await updateUser(owner, { $set: { createdAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000) } });

  await refused(token, "save_design_draft", draftArgs(), /trial has ended/);
  assert.equal((await apply(draft.id, owner.cookie)).status, 402);
  assert.equal((await readStore()).design, null);
});
