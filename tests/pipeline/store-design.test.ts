import assert from "node:assert/strict";
import { test } from "node:test";
import { readyShipping } from "../../src/features/stores/shipping";
import { readyEnding } from "../../src/features/stores/ending";
import { overlayDraft } from "../../src/features/designs/overlay";
import { contrastRatio, designColors } from "../../src/features/storefront/colors";
import { designOf, sectionsOf } from "../../src/features/storefront/look";
import { storeDesignSchema, type StoreDesign } from "../../src/features/stores/design";
import { emptySeo, noPixels } from "../../src/features/stores/marketing";
import type { PublicStore } from "../../src/features/stores/types";

const design: StoreDesign = storeDesignSchema.parse({
  name: "Harbour",
  palette: { background: "#f4efe2", ink: "#141414", accent: "#d9381e", soft: "#e9e2d0" },
  fonts: "grotesk",
  header: "boxed",
  hero: "card",
  categories: "arches",
  cards: "overlay",
  grid: "lead",
  photoRatio: "square",
  corners: "square",
  spacing: "compact",
  sections: [{ type: "statement", text: "Cut by hand." }, { type: "products" }],
});

test("a store without a design is drawn with its ready look and the seller's colour", () => {
  const ready = designOf({ style: "noir", accent: null, design: null });
  const recoloured = designOf({ style: "noir", accent: "#123456", design: null });

  assert.deepEqual([ready.hero, ready.fonts, ready.cards, ready.palette.accent], ["cover", "didone", "centered", "#c8a877"]);
  assert.equal(recoloured.palette.accent, "#123456");
  assert.deepEqual(sectionsOf({ style: "noir", design: null }, []).map((section) => section.type), ["products"]);
});

test("a design replaces every part of the ready style, sections in its order", () => {
  assert.equal(designOf({ style: "noir", accent: "#123456", design }), design);
  assert.deepEqual(sectionsOf({ style: "noir", design }, []).map((section) => section.type), ["statement", "products"]);
});

test("every text colour of a design can be read on its background, whatever the four colours are", () => {
  const samples = ["#000000", "#ffffff", "#777777", "#ff0000", "#ffff00", "#00ff66", "#1f4bd1", "#f4efe2", "#111311", "#ff7aa2"];

  for (const [index, background] of samples.entries()) {
    for (const ink of samples) {
      for (const accent of samples) {
        const soft = samples[(index + 3) % samples.length];
        const colors = designColors({ background, ink, accent, soft });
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
          [colors.onSoft, colors.soft],
          [colors.onSoftMuted, colors.soft],
          [colors.onFoot, colors.foot],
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
    categories: [],
    pages: [],
    id: "s1",
    slug: "nour",
    name: "Nour",
    category: "fashion",
    locale: "en",
    currency: "EGP",
    whatsapp: "+201012345678",
  showWhatsapp: true,
    style: "atelier",
    accent: null,
    headline: "Old",
    tagline: "Old line",
    coverUrl: "https://example.com/old.jpg",
    deliveryFee: 5000, shipping: readyShipping,
    seo: emptySeo,
    pixels: noPixels,
    design: null,
    logo: null,
    ending: readyEnding,
  };
  const preview = overlayDraft(store, { design, headline: "New", tagline: "", coverUrl: null, style: null, accent: null });

  assert.deepEqual(preview, { ...store, design, headline: "New", tagline: "", coverUrl: null });
  assert.equal(store.headline, "Old");
});
