import assert from "node:assert/strict";
import { test } from "node:test";
import { bestStyles, isSmallCover, type PhotoFacts, type StoreFacts } from "../../src/features/stores/best-styles";
import { storeCategories } from "../../src/features/stores/niches";
import { hasPlainBackground } from "../../src/features/stores/plain-background";
import { readyDesigns } from "../../src/features/stores/ready-designs";
import { retiredStyles } from "../../src/features/stores/types";

const photo = (plain: boolean | null, side = 1600): PhotoFacts => ({ width: side, height: side * 0.75, plain });
const facts = (changes: Partial<StoreFacts>): StoreFacts => ({ cover: null, productPhoto: photo(false), productCount: 6, ...changes });
const heroesFor = (changes: Partial<StoreFacts>, category: Parameters<typeof bestStyles>[0] = "fashion") =>
  bestStyles(category, facts(changes)).map(({ style }) => readyDesigns[style].design.hero);

test("a big clear photo gets the looks that show it across the screen", () => {
  assert.deepEqual(bestStyles("travel", facts({ cover: photo(false) })).map(({ style }) => style), ["trail", "poster", "shelf"]);

  for (const category of storeCategories) {
    assert.ok(bestStyles(category, facts({ cover: photo(false) })).every(({ reason }) => reason === "photo"), category);
  }
});

test("a product on a plain background gets a look about one product", () => {
  assert.equal(bestStyles("eyewear", facts({ productPhoto: photo(true), productCount: 3 }))[0].style, "solo");
  assert.equal(bestStyles("tools", facts({ productPhoto: photo(true) }))[0].style, "workshop");
  assert.ok(!heroesFor({ productPhoto: photo(false) }).includes("alone"));
});

test("only a main photo on a plain background melts into the page", () => {
  assert.equal(bestStyles("cleaning", facts({ cover: photo(true) }))[0].style, "fresh");
  assert.ok(storeCategories.every((category) => !heroesFor({ cover: photo(false) }, category).includes("melt")));
  assert.ok(storeCategories.every((category) => !heroesFor({ cover: photo(null) }, category).includes("melt")));
});

test("without a good main photo the products fill the first screen", () => {
  assert.equal(bestStyles("art", facts({}))[0].style, "gallery");

  for (const cover of [null, photo(false, 600)]) {
    assert.ok(bestStyles("handmade", facts({ cover })).some(({ reason }) => reason === "products"));
  }
});

test("a small photo is never spread over the whole screen", () => {
  assert.equal(isSmallCover(photo(false, 600)), true);
  assert.equal(isSmallCover("unknown"), false);

  for (const category of storeCategories) {
    const best = bestStyles(category, facts({ cover: photo(true, 600), productCount: 1 }));
    assert.ok(best.every(({ reason }) => reason === "smallPhoto"), category);
  }
});

test("every niche gets three different looks that are still offered, and an empty store none", () => {
  for (const category of storeCategories) {
    for (const cover of [null, "unknown" as const, photo(true), photo(false), photo(null), photo(false, 500)]) {
      const styles = bestStyles(category, facts({ cover, productCount: 1, productPhoto: null })).map(({ style }) => style);
      assert.equal(new Set(styles).size, 3, category);
      assert.ok(styles.every((style) => !retiredStyles.includes(style)), category);
    }

    assert.deepEqual(bestStyles(category, { cover: null, productPhoto: null, productCount: 0 }), []);
  }
});

function draw(colorAt: (x: number, y: number) => number[]) {
  const data = Array.from({ length: 64 * 48 }, (_, index) => [...colorAt(index % 64, Math.floor(index / 64)), 255]).flat();
  return { data, width: 64, height: 48 };
}

test("a plain background is told from a busy one", () => {
  const inside = (x: number, y: number) => x > 20 && x < 44 && y > 12 && y < 36;

  assert.equal(hasPlainBackground(draw((x, y) => (inside(x, y) ? [200, 20, 20] : [240, 240, 238]))), true);
  // Light that falls off to one side.
  assert.equal(hasPlainBackground(draw((x, y) => (inside(x, y) ? [20, 20, 20] : [250 - x / 2, 250 - x / 2, 250 - x / 2]))), true);
  assert.equal(hasPlainBackground(draw((x, y) => ((x + y) % 2 ? [40, 30, 20] : [60, 45, 30]))), false);
  assert.equal(hasPlainBackground(draw((x) => (x < 32 ? [20, 60, 160] : [230, 200, 90]))), false);
});
