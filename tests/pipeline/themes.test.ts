import assert from "node:assert/strict";
import { test } from "node:test";
import { bestThemes, readThemeToken, themePicturePath, themePreviewPath, themeTone, themeTones } from "../../src/features/designs/theme-choice";
import { offeredStyles } from "../../src/features/stores/types";
import { takeTurn } from "../../src/features/designs/components/themes/loading-turns";

const token = (path: string) => path.replace("/preview/", "");

test("the address of a theme is read back, and the token of a design is not a theme", () => {
  assert.deepEqual(readThemeToken(token(themePreviewPath("night"))), { choice: "night", picture: false });
  assert.deepEqual(readThemeToken(token(themePicturePath("now"))), { choice: "now", picture: true });

  for (const other of ["theme.", "theme.unknown", "theme.linen", "theme..picture", "theme.night.now", "q3Zk_-x", "q3Zk.now"]) {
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

test("the best themes come first, once each, and an empty store gets those of its niche", () => {
  const cover = { width: 2000, height: 1500, plain: false };
  const found = bestThemes("fashion", { cover, productPhoto: null, productCount: 5 });
  assert.equal(new Set(found.map(({ style }) => style)).size, found.length);
  assert.ok(found.slice(0, 3).every(({ reason }) => reason));
  assert.ok(found.length > 3);

  const empty = bestThemes("fashion", { cover: null, productPhoto: null, productCount: 0 });
  assert.ok(empty.length > 0 && empty.every(({ reason }) => !reason));
});

test("only three pictures load at once, and a finished or removed one lets the next start", () => {
  const started: number[] = [];
  const ends = [0, 1, 2, 3, 4, 5].map((place) => takeTurn(() => started.push(place)));
  assert.deepEqual(started, [0, 1, 2]);

  ends[3]();
  ends[0]();
  ends[0]();
  assert.deepEqual(started, [0, 1, 2, 4]);

  ends.forEach((end) => end());
  assert.deepEqual(started, [0, 1, 2, 4, 5]);
});
