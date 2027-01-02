import assert from "node:assert/strict";
import { test } from "node:test";
import { readCategoryDraft, toCategoryDraft } from "../../src/features/categories/category-draft";
import { freeSlug, readSlug, slugOf } from "../../src/features/categories/slug";
import { unsavedCategories } from "../../src/features/categories/unsaved";
import { moveItem } from "../../src/shared/move-item";

test("the address of a category keeps its own letters and is free", () => {
  assert.equal(slugOf("  Leather Bags & more! "), "leather-bags-more");
  assert.equal(slugOf("شنط جلد"), "شنط-جلد");
  assert.equal(slugOf("../../?#"), "category");
  assert.equal(freeSlug("Bags", new Set(["bags", "bags-2"])), "bags-3");
});

test("an address is read with or without its letters encoded", () => {
  assert.equal(readSlug(encodeURIComponent("شنط-جلد")), "شنط-جلد");
  assert.equal(readSlug("شنط-جلد"), "شنط-جلد");
  assert.equal(readSlug("%E0%A4%A"), "%E0%A4%A");
});

test("a name that only products hold is a category too, once, with a free address", () => {
  const found = unsavedCategories([{ name: "Bags", slug: "bags" }], ["Shoes", "", "Bags", "shoes", "Shoes"]);
  assert.deepEqual(found.map(({ name, slug }) => [name, slug]), [["Shoes", "shoes"], ["shoes", "shoes-2"]]);
  assert.ok(found.every(({ hidden, photoUrl }) => !hidden && photoUrl === null));
});

test("the form of a category names the field that is wrong", () => {
  const draft = { ...toCategoryDraft(null), name: " Bags " };
  assert.deepEqual(readCategoryDraft(draft), {
    ok: true, input: { name: "Bags", photoUrl: null, description: "", hidden: false, seoTitle: "", seoDescription: "" },
  });
  assert.deepEqual(readCategoryDraft({ ...draft, name: " " }), { ok: false, fields: ["name"] });
  assert.deepEqual(readCategoryDraft({ ...draft, photoUrl: "javascript:alert(1)" }), { ok: false, fields: ["photoUrl"] });
});

test("an item moves one place and never past an end", () => {
  assert.deepEqual(moveItem(["a", "b", "c"], 2, -1), ["a", "c", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 0, -1), ["a", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 1, 1), ["a", "b"]);
});
