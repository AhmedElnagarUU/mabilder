import assert from "node:assert/strict";
import { test } from "node:test";
import { readyEnding, socialUrl, storeEndingSchema, toEnding } from "../../src/features/stores/ending";

test("a store saved before the footer could be changed shows the ready one", () => {
  for (const saved of [undefined, null, {}, { footer: { tone: "red" } }]) {
    assert.deepEqual(toEnding(saved), readyEnding);
  }

  assert.deepEqual(storeEndingSchema.parse(readyEnding), readyEnding);
});

test("a name or a link becomes the address of that account", () => {
  assert.equal(socialUrl("instagram", " @my.store "), "https://www.instagram.com/my.store");
  assert.equal(socialUrl("tiktok", "mystore"), "https://www.tiktok.com/@mystore");
  assert.equal(socialUrl("facebook", "facebook.com/mystore"), "https://facebook.com/mystore");
  assert.equal(socialUrl("facebook", "http://m.facebook.com/mystore?id=1"), "https://m.facebook.com/mystore?id=1");
});

test("anything else is no link", () => {
  for (const typed of ["", "my store", "instagram.com", "https://instagram.com/", "https://example.com/mystore", "https://notinstagram.com/a", "javascript:alert(1)", "javascript://instagram.com/%0aalert(1)"]) {
    assert.equal(socialUrl("instagram", typed), null, typed);
  }
});
