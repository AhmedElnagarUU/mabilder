import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { lookPicture } from "../../src/features/stores/look-pictures";
import { nichePhoto, nicheThumb, stylesFor } from "../../src/features/stores/niches";
import { extraPhoto, isExtraGood, themeExample } from "../../src/features/stores/theme-examples";
import { readyDesigns } from "../../src/features/stores/ready-designs";
import { retiredHeroes } from "../../src/features/stores/design";
import { offeredStyles, retiredStyles, storeCategories, storeLocales, storeStyles } from "../../src/features/stores/types";
import ar from "../../src/messages/ar.json";
import en from "../../src/messages/en.json";

const inPublic = (path: string) => existsSync(join(process.cwd(), "public", path));
const messages = { en, ar };

type Texts = Record<string, { headline?: string; tagline?: string } | string | undefined>;

test("every category has its photos, suited looks and texts in both languages", () => {
  for (const category of storeCategories) {
    assert.ok(inPublic(nichePhoto(category)) && inPublic(nicheThumb(category)), `${category}: photo`);

    const styles = stylesFor(category);
    assert.ok(new Set(styles).size >= 3 && new Set(styles).size === styles.length, `${category}: styles`);
    assert.ok(styles.every((style) => storeStyles.includes(style)), `${category}: unknown style`);

    for (const [locale, { shop, storefront }] of Object.entries(messages)) {
      const fallback = (storefront.fallback as Texts)[category];
      assert.ok((shop.categories as Texts)[category], `${locale} ${category}: name`);
      assert.ok(typeof fallback === "object" && fallback.headline && fallback.tagline, `${locale} ${category}: fallback`);
    }
  }
});

test("every ready style has a name in both languages", () => {
  for (const [locale, { shop }] of Object.entries(messages)) {
    for (const style of storeStyles) {
      assert.ok((shop.styles as Texts)[style], `${locale} ${style}`);
    }
  }
});

test("the four looks offered first are clearly different, and one is not on a white page", () => {
  const coloured = ["noir", "pulse", "pop", "gallery", "fresh", "night", "poster"];

  for (const category of storeCategories) {
    const styles = stylesFor(category);
    const heroes = new Set(styles.map((style) => readyDesigns[style].design.hero));

    assert.equal(styles.length, 4, category);
    assert.ok(heroes.size >= 3, `${category}: first screens`);
    assert.ok(styles.some((style) => coloured.includes(style)), `${category}: page colours`);
  }
});

test("no look with a first screen cut in two is offered", () => {
  for (const category of storeCategories) {
    assert.ok(stylesFor(category).every((style) => !retiredStyles.includes(style)), category);
  }

  for (const style of storeStyles) {
    assert.equal(retiredHeroes.includes(readyDesigns[style].design.hero), retiredStyles.includes(style), style);
  }

  assert.ok(offeredStyles.length >= 20);
});

test("every offered look has an example of its own, with its photos, words and picture in both languages", () => {
  const categories = offeredStyles.map((style) => themeExample(style)?.category);
  assert.equal(new Set(categories).size, offeredStyles.length);

  for (const style of offeredStyles) {
    const goods = themeExample(style)?.goods ?? [];
    assert.ok(goods.length >= 4 && new Set(goods).size === goods.length, `${style}: products`);
    assert.ok(goods.every((good) => inPublic(isExtraGood(good) ? extraPhoto(good) : nichePhoto(good))), `${style}: photos`);

    for (const locale of storeLocales) {
      const { examples } = messages[locale];
      assert.ok((examples.names as Texts)[style], `${locale} ${style}: name`);
      assert.ok(goods.every((good) => examples.goods[good]), `${locale} ${style}: product names`);
      assert.ok(inPublic(lookPicture(style, locale)), `${locale} ${style}: picture`);
    }
  }
});
