import assert from "node:assert/strict";
import { test } from "node:test";
import { checkOwnDesign } from "../../src/features/designs/own-design";
import { finishedSection, moveItem, newSection } from "../../src/features/designs/own-sections";
import type { StoreDesign } from "../../src/features/stores/design";
import { readyDesigns } from "../../src/features/stores/ready-designs";
import { storeStyles } from "../../src/features/stores/types";

const withPhoto = Array.from({ length: 4 }, () => ({ photos: ["https://example.com/a.jpg"] }));
const design: StoreDesign = { ...readyDesigns.atelier.design, name: "Mine", sections: [{ type: "products" }] };

test("every ready look is allowed as the seller's own design", () => {
  for (const style of storeStyles) {
    assert.deepEqual(checkOwnDesign({ ...design, ...readyDesigns[style].design }, withPhoto), [], style);
  }
});

test("unreadable colours and parts the shop has no photos or products for are refused", () => {
  const codes = (changes: Partial<StoreDesign>, products: { photos: string[] }[] = withPhoto) =>
    checkOwnDesign({ ...design, ...changes }, products).map((issue) => issue.code);

  assert.deepEqual(codes({ palette: { ...design.palette, ink: "#bbbbbb" } }), ["faint_text"]);
  assert.deepEqual(codes({ palette: { ...design.palette, accent: design.palette.background } }), ["invisible_color"]);
  assert.deepEqual(codes({ hero: "product" }, []), ["hero_needs_photo"]);
  assert.deepEqual(codes({ grid: "rail" }, withPhoto.slice(1)), ["grid_needs_products"]);
});

test("a new section is unfinished until its needed fields are filled in", () => {
  for (const type of ["story", "banner", "gallery", "statement", "ticker", "questions"] as const) {
    assert.equal(finishedSection(newSection(type)), null, type);
  }

  assert.deepEqual(finishedSection(newSection("categories")), { type: "categories" });
  assert.deepEqual(finishedSection(newSection("featured", "p1")), { type: "featured", productId: "p1" });
});

test("empty optional fields and empty lines are left out", () => {
  assert.deepEqual(finishedSection({ type: "products", title: "  " }), { type: "products" });
  assert.deepEqual(finishedSection({ type: "story", title: " Us ", text: "Since 2019.", photoUrl: "" }), {
    type: "story", title: "Us", text: "Since 2019.",
  });
  assert.deepEqual(finishedSection({ type: "ticker", items: ["One", "", "Two", " "] }), { type: "ticker", items: ["One", "Two"] });
});

test("a section moves by one place and never out of the list", () => {
  assert.deepEqual(moveItem(["a", "b", "c"], 2, 1), ["a", "c", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 0, -1), ["a", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 1, 2), ["a", "b"]);
});
