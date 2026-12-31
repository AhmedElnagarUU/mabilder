import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { nichePhoto, nicheThumb, stylesFor } from "../../src/features/stores/niches";
import { storeCategories, storeStyles } from "../../src/features/stores/types";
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
