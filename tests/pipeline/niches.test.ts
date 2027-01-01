import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { lookPicture } from "../../src/features/stores/look-pictures";
import { nichePhoto, nicheThumb, stylesFor } from "../../src/features/stores/niches";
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

test("every look has a picture of a real store page for every category, and side by side they differ", () => {
  for (const category of storeCategories) {
    for (const locale of storeLocales) {
      assert.ok(storeStyles.every((style) => inPublic(lookPicture(category, style, locale))), `${category} ${locale}`);
      assert.equal(new Set(stylesFor(category).map((style) => lookPicture(category, style, locale))).size, 4, category);
    }
  }
});
