import assert from "node:assert/strict";
import { test } from "node:test";
import { accentTextColor, contrastRatio, readableTextColor } from "../../src/features/storefront/colors";

test("text on a filled accent is black or white, whichever can be read", () => {
  assert.equal(readableTextColor("#ffffff"), "#000000");
  assert.equal(readableTextColor("#ffd84d"), "#000000");
  assert.equal(readableTextColor("#000000"), "#ffffff");
  assert.equal(readableTextColor("#2b1a6f"), "#ffffff");

  for (const accent of ["#777777", "#ff0000", "#0099ff", "#22aa55"]) {
    assert.ok(contrastRatio(accent, readableTextColor(accent)) >= 4.5, accent);
  }
});

test("an accent used as text is adjusted until it shows on the background", () => {
  assert.equal(accentTextColor("#6f3521", "#f3eee4"), "#6f3521");

  for (const [accent, background] of [["#000000", "#0c0b0d"], ["#ffff00", "#fff5e4"], ["#f3eee4", "#f3eee4"]]) {
    assert.ok(contrastRatio(accentTextColor(accent, background), background) >= 4.5, accent);
  }
});
