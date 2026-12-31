import assert from "node:assert/strict";
import { test } from "node:test";
import { hasOtherScript, toSlugBase } from "../../src/features/stores/slug";
import { slugSchema } from "../../src/features/stores/types";

test("ST-2: an Arabic name becomes an address people can read", () => {
  for (const [name, slug] of [
    ["متجر النيل", "mtjr-alnil"],
    ["نور", "nor"],
    ["وردة يوسف", "wrda-yosf"],
    ["أزياء سارة ٢٠٢٦", "azia-sara-2026"],
    ["مـــحمّد Café", "mhmd-cafe"],
  ]) {
    assert.equal(toSlugBase(name), slug, name);
    assert.equal(hasOtherScript(name), false, name);
    assert.ok(slugSchema.safeParse(slug).success);
  }
});

test("ST-2: other letters are reported, so the address gets a suffix", () => {
  assert.ok(hasOtherScript("Нил Shop"));
  assert.ok(!hasOtherScript("Cairo Threads"));
});
