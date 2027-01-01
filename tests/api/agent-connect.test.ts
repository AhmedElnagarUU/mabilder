import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { connect, mcpUrl, refused, succeed } from "./agent-client";
import { request } from "./client";
import { addProduct, createOwner, createStore, publish, type Owner } from "./store-fixtures";

let owner: Owner;
let slug: string;

before(async () => {
  owner = await createOwner("Agent Connect");
  slug = (await createStore(owner)).slug;
  await addProduct(owner);
  await publish(owner);
});

after(disconnectFromDatabase);

async function open(path: string): Promise<string> {
  const response = await request(path, { cookie: owner.cookie });
  assert.equal(response.status, 200, path);
  return response.text();
}

test("the AI agent link is in the menu and on the home page, and says when an agent is connected", async () => {
  const home = await open("/en/shop");
  assert.equal(home.split('href="/en/shop/agents"').length - 1, 2);
  assert.doesNotMatch(home, />Connected</);

  await connect(owner);
  assert.match(await open("/en/shop"), /Connected/);
});

test("the AI agent page shows the link to copy and how to add it, in both languages", async () => {
  for (const locale of ["en", "ar"]) {
    const page = await open(`/${locale}/shop/agents`);
    assert.ok(page.includes(mcpUrl()));
    assert.match(page, /Add custom connector/);
    assert.match(page, /claude\.ai\/customize\/connectors/);

    const guide = await open(`/${locale}/help/ai-agents`);
    assert.match(guide, /Add custom connector/);
    assert.match(guide, /Add custom MCP server/);
  }
});

test("the agent changes the end of the page, and what it leaves out stays", async () => {
  const token = (await connect(owner)).access_token;
  const first = await succeed(token, "update_page_end", {
    notes: { delivery: { title: "Fast delivery" }, questions: { hidden: true } },
    footer: { about: "Shirts from <b>Cairo</b>", hours: "10 to 6", instagram: "@cairo.shirts" },
  });
  assert.deepEqual([first.page_end.notes.delivery.title, first.page_end.notes.delivery.hidden], ["Fast delivery", false]);

  const { page_end } = await succeed(token, "update_page_end", { footer: { tone: "accent" } });
  assert.deepEqual([page_end.footer.tone, page_end.footer.hours, page_end.notes.questions.hidden], ["accent", "10 to 6", true]);
  assert.deepEqual((await succeed(token, "get_store")).page_end, page_end);

  const shop = await open(`/store/${slug}`);
  assert.match(shop, /Fast delivery/);
  assert.match(shop, /instagram\.com\/cairo\.shirts/);
  assert.ok(!shop.includes("<b>Cairo</b>"));

  const lines = await succeed(token, "update_page_end", { top_line: { text: "New this week" }, menu_whatsapp: { hidden: true }, footer: { whatsapp: { text: "Ask us" } } });
  assert.deepEqual([lines.page_end.top, lines.page_end.menu], [{ hidden: false, text: "New this week" }, { hidden: true, text: "" }]);
  assert.deepEqual([lines.page_end.footer.whatsapp, lines.page_end.footer.tone], [{ hidden: false, text: "Ask us" }, "accent"]);
  await refused(token, "update_page_end", { footer: { facebook: "https://example.com/me" } }, /footer\.facebook/);
  await refused(token, "update_page_end", { footer: { about: "x".repeat(301) } }, /about/);
  await refused(token, "update_page_end", { html: "x" }, /Invalid arguments/);
});

test("the agent deletes a saved design only with the seller's yes, and only their own", async () => {
  const token = (await connect(owner)).access_token;
  const { draft_id } = await succeed(token, "change_design", { note: "Green", design: { palette: { accent: "#1f3d2c" } } });
  const other = await createOwner("Agent Connect Other");
  await createStore(other);
  const otherToken = (await connect(other)).access_token;

  await refused(otherToken, "delete_design_draft", { draft_id, seller_approved: true }, /not found/);
  await refused(token, "delete_design_draft", { draft_id }, /seller_approved/);
  await succeed(token, "delete_design_draft", { draft_id, seller_approved: true });
  await refused(token, "delete_design_draft", { draft_id, seller_approved: true }, /not found/);
});

test("the agent undoes the last change of a landing page, once", async () => {
  const token = (await connect(owner)).access_token;
  const { page } = await succeed(token, "create_landing_page", { template: "quick-offer", locale: "en", name: "Undo Page" });
  await succeed(token, "update_landing_page", { page_id: page.id, version: page.version, name: "Changed Page" });

  const undone = (await succeed(token, "undo_landing_page", { page_id: page.id })).page;
  assert.equal(undone.name, "Undo Page");
  await refused(token, "undo_landing_page", { page_id: page.id }, /no earlier version/);
  await refused(token, "undo_landing_page", { page_id: "missing" }, /not found/);
});
