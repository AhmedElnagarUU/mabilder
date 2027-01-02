import assert from "node:assert/strict";
import { test } from "node:test";
import { readyShipping } from "../../src/features/stores/shipping";
import { readyEnding } from "../../src/features/stores/ending";
import { changedFields } from "../../src/features/shop/changed-fields";
import { isDeleteWord } from "../../src/features/shop/delete-word";
import { nextStep } from "../../src/features/shop/next-step";
import { dropLeadingZeros, isZero } from "../../src/features/shop/number-text";
import { hiddenProduct, readProductDraft, toProductDraft } from "../../src/features/shop/product-draft";
import { toErrorCode, toFieldNames } from "../../src/features/shop/request";
import { hasWords } from "../../src/features/shop/find-words";
import { readSettingsDraft, toSettingsDraft } from "../../src/features/shop/settings-draft";
import { countByStatus, filterOrders } from "../../src/features/shop/status-counts";
import { productGroups } from "../../src/features/shop/category-filter";
import type { Store } from "../../src/features/stores/types";
import { emptySeo, noPixels } from "../../src/features/stores/marketing";

const store: Store = {
  id: "s1",
  ownerId: "u1",
  slug: "nour",
  name: "Nour",
  category: "fashion",
  locale: "en",
  currency: "EGP",
  whatsapp: "+201012345678",
  showWhatsapp: true,
  style: "atelier",
  accent: null,
  headline: "",
  tagline: "",
  coverUrl: null,
  deliveryFee: 5000, shipping: readyShipping,
  published: false,
  closedReason: null,
  seo: emptySeo,
  pixels: noPixels,
  design: null,
  logo: null,
  ending: readyEnding,
  createdAt: "2026-01-01T00:00:00.000Z",
};

test("the next step follows the store state", () => {
  assert.equal(nextStep(false, []), "add_product");
  assert.equal(nextStep(true, []), "add_product");
  assert.equal(nextStep(false, [{ active: false }]), "show_product");
  assert.equal(nextStep(false, [{ active: true }]), "publish");
  assert.equal(nextStep(true, [{ active: true }]), "share");
});

test("only changed fields are kept", () => {
  assert.deepEqual(changedFields({ a: 1, b: "x", c: null }, { a: 1, b: "y", c: null }), { b: "y" });
});

test("settings send only what changed, converted for the API", () => {
  const draft = toSettingsDraft(store);
  assert.deepEqual(readSettingsDraft(store, draft), { ok: true, changes: {} });
  assert.deepEqual(readSettingsDraft(store, { ...draft, headline: "Hi" }), {
    ok: true,
    changes: { headline: "Hi" },
  });
  assert.deepEqual(readSettingsDraft(store, { ...draft, slug: "a b" }), {
    ok: false,
    fields: ["slug"],
  });
});

test("a product draft becomes minor units or names the wrong fields", () => {
  const draft = { ...toProductDraft(null, "EGP"), name: "Dress", price: "١٢٠", photos: ["https://x.test/a.jpg"] };
  const read = readProductDraft(draft, "EGP");
  assert.ok(read.ok);
  assert.equal(read.input.price, 12000);
  assert.equal(read.input.oldPrice, null);

  const bad = readProductDraft({ ...draft, price: "", oldPrice: "no", photos: [] }, "EGP");
  assert.ok(!bad.ok);
  assert.deepEqual([...bad.fields].sort(), ["oldPrice", "photos", "price"]);
});

test("orders are counted and filtered by status", () => {
  const orders = [{ status: "new" }, { status: "new" }, { status: "cancelled" }] as const;
  const counts = countByStatus([...orders]);
  assert.equal(counts.all, 3);
  assert.equal(counts.new, 2);
  assert.equal(counts.shipped, 0);
  assert.equal(filterOrders([...orders], "cancelled").length, 1);
});

test("API errors are reduced to known codes and field names", () => {
  assert.equal(toErrorCode("slug_taken"), "slug_taken");
  assert.equal(toErrorCode("boom"), "default");
  assert.deepEqual(toFieldNames([{ path: "photos.0" }, { path: "name" }]), ["photos", "name"]);
});

test("the product groups follow the order of the categories, and leave out the empty ones", () => {
  const named = ["a", "", "b", "a"].map((category) => ({ category }));
  assert.deepEqual(productGroups(named, ["b", "a", "empty"]), [
    { category: "b", count: 1 }, { category: "a", count: 2 }, { category: "", count: 1 },
  ]);
  assert.deepEqual(productGroups([{ category: "" }], ["a"]), []);
});

test("a product is deleted only after the word is typed", () => {
  assert.ok(isDeleteWord("DELETE", "DELETE"));
  assert.ok(isDeleteWord(" Delete ", "DELETE"));
  assert.ok(isDeleteWord("حذف", "حذف"));
  assert.ok(!isDeleteWord("", "DELETE"));
  assert.ok(!isDeleteWord("DELET", "DELETE"));
});

test("hiding from the delete box changes nothing else and keeps the stock", () => {
  const saved = {
    ...{ id: "p1", createdAt: "2026-01-01T00:00:00.000Z", name: "Mug", description: "Clay", price: 19000, oldPrice: null },
    ...{ stock: 4, sizes: [], category: "Pottery", photos: ["https://example.com/a.jpg"], active: true, seoTitle: "", seoDescription: "" },
  };
  const { id, createdAt, ...input } = saved;

  assert.ok(id && createdAt);
  assert.deepEqual(hiddenProduct(saved), { ...input, active: false, stockBefore: 4 });
});

test("a number box drops the zeros in front and knows a 0", () => {
  assert.deepEqual(["05", "0", "007", "0.5", "٠٥", "10", ""].map(dropLeadingZeros), ["5", "0", "7", "0.5", "٥", "10", ""]);
  assert.deepEqual(["0", "0.00", "٠", " 0 "].map(isZero), [true, true, true, true]);
  assert.deepEqual(["", "10", "0.5", "x"].map(isZero), [false, false, false, false]);
});

test("a search finds a name whatever capitals, Arabic marks or letter forms are typed", () => {
  assert.ok(hasWords("Candles and scents", "CANDLE"));
  assert.ok(hasWords("أزياء", "ازياء"));
  assert.ok(hasWords("حلويات وشوكولاتة", "شوكولاته"));
  assert.ok(hasWords("Bags", ""));
  assert.ok(!hasWords("Bags", "shoes"));
});
