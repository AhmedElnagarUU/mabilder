import assert from "node:assert/strict";
import { test } from "node:test";
import { nowPicturePath, readThemeToken, themeExamplePath, themePreviewPath, themeTone, themeTones } from "../../src/features/designs/theme-choice";
import { groupStyles } from "../../src/features/stores/best-styles";
import { offeredStyles, storeCategories } from "../../src/features/stores/types";

const token = (path: string) => path.replace("/preview/", "");

test("the address of a theme is read back, and the token of a design is not a theme", () => {
  assert.deepEqual(readThemeToken(token(themePreviewPath("night"))), { show: "own", choice: "night" });
  assert.deepEqual(readThemeToken(token(themePreviewPath("now"))), { show: "own", choice: "now" });
  assert.deepEqual(readThemeToken(token(nowPicturePath)), { show: "picture", choice: "now" });
  assert.deepEqual(readThemeToken(token(themeExamplePath("night", "ar"))), { show: "example", choice: "night", locale: "ar" });

  for (const other of [
    "theme.", "theme.unknown", "theme.linen", "theme..picture", "theme.night.now", "theme.night.picture", "theme.night.example-",
    "theme.night.example-fr", "theme.now.example-en", "theme.linen.example-en", "theme.night.example-en.example-en", "q3Zk_-x", "q3Zk.now",
  ]) {
    assert.equal(readThemeToken(other), null, other);
  }
});

test("every theme has one group and no group is empty", () => {
  assert.equal(themeTone("night"), "dark");
  assert.equal(themeTone("atelier"), "light");
  assert.equal(themeTone("pop"), "colourful");

  for (const tone of themeTones) {
    assert.ok(offeredStyles.filter((style) => themeTone(style) === tone).length >= 3, tone);
  }
});

test("every store sees all themes, each once, with the fitting ones apart", () => {
  for (const category of storeCategories) {
    const { fitting, others } = groupStyles(category);
    assert.equal(fitting.length, 4, category);
    assert.deepEqual([...fitting, ...others].sort(), [...offeredStyles].sort(), category);
  }
});
