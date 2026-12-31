import assert from "node:assert/strict";
import { test } from "node:test";
import { overlayDraft } from "../../src/features/designs/overlay";
import { contrastRatio, designColors } from "../../src/features/storefront/colors";
import { resolveLook } from "../../src/features/storefront/look";
import { storeDesignSchema, type StoreDesign } from "../../src/features/stores/design";
import { emptySeo, noPixels } from "../../src/features/stores/marketing";
import type { PublicStore } from "../../src/features/stores/types";

const design: StoreDesign = storeDesignSchema.parse({
  name: "Harbour",
  palette: { background: "#f4efe2", ink: "#141414", accent: "#d9381e", highlight: "#f2c14e" },
  fonts: "poster",
  header: "bar",
  hero: "poster",
  cards: "overlay",
  grid: "mosaic",
  corners: "square",
  lines: "bold",
  spacing: "compact",
  texture: "grain",
  photoShape: "plain",
  sections: [{ type: "statement", text: "Cut by hand." }, { type: "products" }],
});

test("a store without a design is drawn with the parts of its ready style", () => {
  const parts = (style: "atelier" | "pop" | "noir") => {
    const { custom, header, hero, cards, grid, sections } = resolveLook({ style, design: null });
    return [custom, header, hero, cards, grid, sections.map((section) => section.type).join()];
  };

  assert.deepEqual(parts("atelier"), [false, "line", "editorial", "caption", "staggered", "products"]);
  assert.deepEqual(parts("pop"), [false, "pill", "blocks", "sticker", "color-blocks", "products"]);
  assert.deepEqual(parts("noir"), [false, "centered", "cinema", "boxed", "spotlight", "products"]);
});

test("a design replaces every part of the ready style, sections in its order", () => {
  const look = resolveLook({ style: "noir", design });

  assert.equal(look.custom, true);
  assert.deepEqual([look.header, look.hero, look.cards, look.grid, look.fonts], ["bar", "poster", "overlay", "mosaic", "poster"]);
  assert.deepEqual(look.sections.map((section) => section.type), ["statement", "products"]);
});

test("every text colour of a design can be read on its background, whatever the four colours are", () => {
  const samples = ["#000000", "#ffffff", "#777777", "#ff0000", "#ffff00", "#00ff66", "#1f4bd1", "#f4efe2", "#111311", "#ff7aa2"];

  for (const [index, background] of samples.entries()) {
    for (const ink of samples) {
      for (const accent of samples) {
        const highlight = samples[(index + 3) % samples.length];
        const colors = designColors({ background, ink, accent, highlight });
        const pairs = [
          [colors.ink, colors.background],
          [colors.ink, colors.surface],
          [colors.muted, colors.background],
          [colors.muted, colors.surface],
          [colors.accentText, colors.background],
          [colors.accentText, colors.surface],
          [colors.error, colors.background],
          [colors.error, colors.surface],
          [colors.onAccent, colors.accent],
          [colors.onHighlight, colors.highlight],
          ...colors.tints.map((tint) => [tint.text, tint.fill]),
        ];

        for (const [text, fill] of pairs) {
          assert.ok(contrastRatio(text, fill) >= 4.5, `${text} on ${fill} from ${background} ${ink} ${accent}`);
        }
      }
    }
  }
});

test("a preview lays the draft's look and words over the store and changes nothing else", () => {
  const store: PublicStore = {
    id: "s1",
    slug: "nour",
    name: "Nour",
    category: "fashion",
    locale: "en",
    currency: "EGP",
    whatsapp: "+201012345678",
    style: "atelier",
    accent: null,
    headline: "Old",
    tagline: "Old line",
    coverUrl: "https://example.com/old.jpg",
    deliveryFee: 5000,
    seo: emptySeo,
    pixels: noPixels,
    design: null,
  };
  const preview = overlayDraft(store, { design, headline: "New", tagline: "", coverUrl: null, style: null, accent: null });

  assert.deepEqual(preview, { ...store, design, headline: "New", tagline: "", coverUrl: null });
  assert.equal(store.headline, "Old");
});
