import assert from "node:assert/strict";
import { test } from "node:test";
import { draftPage, readPageDraft, toPageDraft } from "../../src/features/store-pages/page-draft";
import { addColumn, addRow, removeLastColumn, removeRow, setCell } from "../../src/features/store-pages/table-edit";
import { createPageSchema, emptyPage, pageContentSchema } from "../../src/features/store-pages/types";
import { deliveryRows, readyShipping, governorates } from "../../src/features/stores/shipping";
import { buttonHref, pageLinks } from "../../src/features/storefront/page-links";
import type { PublicStore } from "../../src/features/stores/types";

const page = { ...emptyPage, title: "Size guide" };

test("a page needs a title and a correct button, table and questions", () => {
  assert.ok(pageContentSchema.safeParse(page).success);
  assert.ok(createPageSchema.safeParse({ title: "A" }).success);

  for (const wrong of [
    { title: " " },
    { photoUrl: "javascript:alert(1)" },
    { button: { label: "Go", opens: "https://evil.example" } },
    { button: { label: "Go", opens: "c/../cart" } },
    { table: [["a", "b"], ["c"]] },
    { questions: [{ question: "Why?", answer: "" }] },
    { html: "<b>" },
  ]) {
    assert.ok(!pageContentSchema.safeParse({ ...page, ...wrong }).success, JSON.stringify(wrong));
  }
});

test("the form leaves out empty questions and names what is wrong", () => {
  const draft = toPageDraft({ ...page, questions: [{ question: "", answer: " " }] }, { address: "Cairo", hours: "", instagram: "" });
  const read = readPageDraft(draft);
  assert.ok(read.ok);
  assert.deepEqual(read.input, { ...page, questions: [], contact: { address: "Cairo", hours: "", instagram: "" } });
  assert.deepEqual(readPageDraft({ ...draft, title: "", questions: [{ question: "Why?", answer: "" }] }), { ok: false, fields: ["title", "questions"] });
  assert.deepEqual(draftPage(draft, "size-guide").slug, "size-guide");
});

test("a table keeps its shape while it changes", () => {
  const table = [["Size", "Chest"], ["S", ""]];
  assert.deepEqual(setCell(table, 1, 1, "88"), [["Size", "Chest"], ["S", "88"]]);
  assert.deepEqual(addRow(table)[2], ["", ""]);
  assert.deepEqual(addColumn(table), [["Size", "Chest", ""], ["S", "", ""]]);
  assert.deepEqual(removeLastColumn(table), [["Size"], ["S"]]);
  assert.deepEqual(removeLastColumn([["a"]]), [["a"]]);
  assert.deepEqual(removeRow(table, 1), []);
});

test("delivery prices are grouped, and no place is promised that the store leaves out", () => {
  const terms = { deliveryFee: 8000, currency: "EGP" as const, shipping: readyShipping };
  assert.deepEqual(deliveryRows(terms), [{ places: null, fee: 8000 }]);

  const byPlace = { ...readyShipping, byPlace: true, prices: { cairo: 5000, giza: 5000, alexandria: 6500 } };
  assert.deepEqual(deliveryRows({ ...terms, shipping: byPlace }), [
    { places: ["cairo", "giza"], fee: 5000 }, { places: ["alexandria"], fee: 6500 }, { places: "others", fee: 8000 },
  ]);

  const rows = deliveryRows({ ...terms, shipping: { ...byPlace, prices: { ...byPlace.prices, aswan: null } } });
  const named = rows.flatMap((row) => (Array.isArray(row.places) ? row.places : []));
  assert.equal(named.length, governorates.length - 1);
  assert.ok(!named.includes("aswan"));
});

test("a page button opens only places of the store", () => {
  const store = {
    slug: "nile", whatsapp: "+201001234567", categories: [{ name: "Bags", slug: "bags" }],
    pages: [{ slug: "about", title: "About", inMenu: true, inFooter: false }, { slug: "مقاسات", title: "Sizes", inMenu: false, inFooter: true }],
  } as unknown as PublicStore;

  assert.equal(buttonHref(store, ""), null);
  assert.match(buttonHref(store, "whatsapp")!, /^https:\/\/wa\.me\/201001234567$/);
  assert.match(buttonHref(store, "c/bags")!, /\/c\/bags$/);
  assert.match(buttonHref(store, "c/gone")!, /\/products$/);
  assert.deepEqual(pageLinks(store, "inMenu", "/x"), [{ href: "/x/about", label: "About" }]);
  assert.deepEqual(pageLinks(store, "inFooter", "/x"), [{ href: `/x/${encodeURIComponent("مقاسات")}`, label: "Sizes" }]);
});
