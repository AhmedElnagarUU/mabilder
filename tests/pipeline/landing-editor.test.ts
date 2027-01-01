import assert from "node:assert/strict";
import { test } from "node:test";
import { readyShipping } from "../../src/features/stores/shipping";
import { groupOf, hasChanges, readPageDraft, toDraftField, toPageDraft, toPreviewPage } from "../../src/features/landing-pages/editor/page-draft";
import { absentTypes, addSection, canMove, emptyItem, moveSection, patchSection } from "../../src/features/landing-pages/editor/sections";
import { templatesFor } from "../../src/features/landing-pages/editor/template-kinds";
import { starterSections } from "../../src/features/landing-pages/starters";
import { pageTemplates, type LandingPage, type PageSection } from "../../src/features/landing-pages/types";
import { noPixels } from "../../src/features/stores/pixels";

const page: LandingPage = {
  id: "p1", slug: "blue-cup", url: "https://go.example.com/blue-cup", previewUrl: "https://example.com/offer/preview/k",
  name: "Blue cup", template: "beauty", theme: "rose", accent: null, locale: "en", published: false, linked: false, productId: null,
  product: { name: "Blue cup", description: "", price: 15050, oldPrice: null, stock: 4, sizes: [], photos: ["https://example.com/a.jpg"] },
  currency: "EGP", whatsapp: "+201012345678", deliveryFee: 0, shipping: readyShipping, showWhatsapp: true, sections: starterSections("beauty", "en"), pixels: noPixels,
  missing: ["headline"], canUndo: false, version: 3, createdAt: "2027-01-01T00:00:00.000Z", updatedAt: "2027-01-01T00:00:00.000Z",
};
const draft = toPageDraft(page);

function withItems(sections: PageSection[], type: "benefits" | "reviews", items: object[]): PageSection[] {
  return patchSection(sections, type, { items });
}

test("an untouched form has nothing to save, and an item that was left empty is not a change", () => {
  assert.equal(hasChanges(page, draft), false);
  const sections = withItems(draft.sections, "benefits", [emptyItem("benefits")]);
  assert.equal(hasChanges(page, { ...draft, sections }), false);
});

test("only what changed is sent, with prices in minor units and Arabic digits understood", () => {
  const read = readPageDraft(page, { ...draft, product: { ...draft.product, price: "١٢٠" }, pixels: { ...draft.pixels, ga4: " G-ABC1234567 " } });
  assert.ok(read.ok);
  assert.deepEqual(Object.keys(read.changes).sort(), ["pixels", "product"]);
  assert.equal(read.changes.product?.price, 12000);
  assert.equal(read.changes.pixels?.ga4, "G-ABC1234567");
});

test("text that is not a number is reported at its box and never saved as nothing", () => {
  const read = readPageDraft(page, {
    ...draft,
    product: { ...draft.product, price: "abc", oldPrice: "x", stock: "-2" },
    deliveryFee: "free",
    pixels: { ...draft.pixels, meta: "nope" },
  });
  assert.ok(!read.ok);
  assert.deepEqual([...new Set(read.fields)].sort(), ["deliveryFee", "pixels.meta", "product.oldPrice", "product.price", "product.stock"]);
});

test("a linked page never sends what comes from the store", () => {
  const linked: LandingPage = { ...page, linked: true, productId: "x1" };
  const changed = { ...toPageDraft(linked), name: "New name", whatsapp: "1", deliveryFee: "9", product: { ...draft.product, name: "Other" } };
  const read = readPageDraft(linked, changed);
  assert.deepEqual(read, { ok: true, changes: { name: "New name" } });
});

test("a review without stars is refused and is not shown in the preview", () => {
  const sections = withItems(draft.sections, "reviews", [{ ...emptyItem("reviews"), name: "Mona", text: "Good" }]);
  const read = readPageDraft(page, { ...draft, sections });
  assert.deepEqual(read, { ok: false, fields: ["sections.reviews"] });

  const shown = toPreviewPage(page, { ...draft, sections }, null).sections.find((section) => section.type === "reviews");
  assert.deepEqual(shown && "items" in shown && shown.items, []);
});

test("the preview follows unsaved words and hides the exact stock and the store of a page that is not linked", () => {
  const store = { name: "Shop", url: "https://shop.example.com", logoUrl: null };
  const preview = toPreviewPage(page, { ...draft, product: { ...draft.product, name: "Red cup", stock: "0", oldPrice: "1" } }, store);
  assert.equal(preview.product.name, "Red cup");
  assert.equal(preview.product.soldOut, true);
  assert.equal(preview.product.oldPrice, null);
  assert.equal("stock" in preview.product, false);
  assert.equal(preview.store, null);
  assert.equal(toPreviewPage({ ...page, linked: true }, draft, store).store, store);
});

test("the first part cannot move and nothing moves above it", () => {
  const { sections } = draft;
  assert.equal(canMove(sections, 0, 1), false);
  assert.equal(moveSection(sections, 1, -1), sections);
  assert.equal(canMove(sections, sections.length - 1, 1), false);
  assert.deepEqual(moveSection(sections, 1, 1).slice(0, 3).map((section) => section.type), ["hero", sections[2].type, sections[1].type]);
});

test("a part the page does not have is added before the order form", () => {
  assert.deepEqual(absentTypes(draft.sections), ["specs"]);
  const types = addSection(draft.sections, "specs").map((section) => section.type);
  assert.equal(types.indexOf("specs") + 1, types.indexOf("order"));
});

test("a server path leads to its box and its group", () => {
  assert.equal(toDraftField("sections.1.items.0.title", draft.sections), `sections.${draft.sections[1].type}`);
  assert.equal(toDraftField("product.photos.2", draft.sections), "product.photos");
  assert.deepEqual(["product.name", "sections.hero", "slug", "whatsapp", "pixels.meta", "link"].map(groupOf), ["product", "parts", "address", "order", "pixels", "link"]);
});

test("every kind of product has a template, its own before the one for everything", () => {
  assert.equal(templatesFor("all", pageTemplates).length, pageTemplates.length);
  assert.deepEqual(templatesFor("electronics", pageTemplates), ["gadget", "quick-offer"]);
});
