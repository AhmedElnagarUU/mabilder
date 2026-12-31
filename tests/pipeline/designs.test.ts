import assert from "node:assert/strict";
import { test } from "node:test";
import { checkDesign, type CheckInput } from "../../src/features/designs/checks";
import { guideExamples } from "../../src/features/designs/guide-examples";
import { overlayDraft } from "../../src/features/designs/overlay";
import { normalizeText, phraseFinder } from "../../src/features/designs/text-match";
import { designChoiceNames, storeDesignSchema, type DesignChoices, type StoreDesign } from "../../src/features/stores/design";
import type { PublicStore } from "../../src/features/stores/types";

const COVER = "https://example.com/cover.jpg";

const products = ["a", "b", "c", "d"].map((id, index) => ({
  id,
  category: index < 2 ? "Dresses" : "Bags",
  photos: [`https://example.com/${id}.jpg`],
  oldPrice: null as number | null,
}));

const good: StoreDesign = {
  name: "Harbour",
  palette: { background: "#eef1ea", ink: "#14211b", accent: "#2f5d46", highlight: "#b9c94a" },
  fonts: "wide",
  header: "line",
  hero: "poster",
  cards: "plain",
  grid: "even",
  corners: "soft",
  lines: "hair",
  spacing: "normal",
  texture: "none",
  photoShape: "plain",
  photoFit: "fill",
  sections: [{ type: "products" }],
};

function choicesOf(design: StoreDesign): DesignChoices {
  const choices = Object.fromEntries(designChoiceNames.map((name) => [name, design[name]]));
  return { ...choices, accent: design.palette.accent } as DesignChoices;
}

function run(design: Partial<StoreDesign> = {}, input: Partial<CheckInput> = {}) {
  return checkDesign({
    design: { ...good, ...design },
    headline: "Cloth from the harbour",
    tagline: "Sewn behind the fish market.",
    coverUrl: COVER,
    products,
    otherDesigns: [],
    ...input,
  });
}

const codes = (result: ReturnType<typeof run>) => result.mustFix.map((issue) => issue.code);

function refuses(code: string, design: Partial<StoreDesign>, input: Partial<CheckInput> = {}): void {
  assert.ok(codes(run(design, input)).includes(code), `${code} expected: ${JSON.stringify([design, input])}`);
}

test("a good design has nothing to fix", () => {
  assert.deepEqual(run(), { mustFix: [], warnings: [] });
});

test("colours must be readable and different", () => {
  const palette = good.palette;
  refuses("faint_text", { palette: { ...palette, ink: "#777777" } });
  refuses("invisible_color", { palette: { ...palette, accent: "#e4e8e0" } });
  refuses("invisible_color", { palette: { ...palette, highlight: "#ffffff" } });
  refuses("same_colors", { palette: { ...palette, highlight: "#31603f" } });
});

test("the well-known machine looks are refused", () => {
  refuses("generic_look", { palette: { background: "#ffffff", ink: "#111111", accent: "#6d28d9", highlight: "#f2b705" } });
  refuses("generic_look", { fonts: "luxe", palette: { background: "#f5efe4", ink: "#211c17", accent: "#b4532a", highlight: "#4a6b52" } });
  refuses("generic_look", { fonts: "bookish", palette: { background: "#0b0b0b", ink: "#f4f1ea", accent: "#c9a96e", highlight: "#3b4a63" } });
  refuses("generic_look", { fonts: "couture", hero: "editorial", cards: "caption", grid: "staggered", corners: "square" });
  // The same cream and terracotta with a type that is not a serif is allowed.
  assert.deepEqual(codes(run({ fonts: "poster", palette: { background: "#f5efe4", ink: "#211c17", accent: "#b4532a", highlight: "#4a6b52" } })), []);
});

test("parts must fit the photos and products", () => {
  for (const hero of ["cinema", "split", "frame"] as const) {
    refuses("hero_needs_photo", { hero }, { coverUrl: null });
    assert.deepEqual(codes(run({ hero })), []);
  }

  refuses("hero_needs_photo", { hero: "collage" }, { products: products.slice(0, 2) });
  refuses("hero_needs_photo", { hero: "product" }, { products: [] });
  refuses("grid_needs_products", { grid: "rail" }, { products: products.slice(0, 3) });
  refuses("grid_needs_products", { grid: "mosaic" }, { products: [] });
  refuses("few_categories", { sections: [{ type: "products" }, { type: "categories" }] }, { products: products.slice(0, 2) });
  refuses("unknown_product", { sections: [{ type: "products" }, { type: "featured", productId: "zzz" }] });
  refuses("no_own_words", {
    sections: [
      { type: "products" },
      { type: "categories" },
      { type: "featured", productId: "a" },
      { type: "gallery", photoUrls: [COVER, COVER] },
    ],
  });
});

test("worn phrases are refused in English and Arabic, with or without marks and alef forms", () => {
  for (const headline of ["Elevate your style", "Crafted with love", "DISCOVER OUR world", "ارتقِ بأناقتك", "صُنِعَ بِحُبّ", "اكتشف عالم العطور", "أناقة لا مثيل لها", "ومصنوع بحب"]) {
    refuses("worn_phrase", {}, { headline });
  }

  refuses("worn_phrase", { sections: [{ type: "products" }, { type: "statement", text: "Timeless elegance" }] });
  assert.equal(normalizeText("أَإِآ  ـمرحباً!"), "ااا مرحبا");
  assert.equal(phraseFinder(["أفضل"])("الافضل"), undefined);
});

test("claims nobody can check are refused, honest words are not", () => {
  const claims = [
    "10,000+ customers", "Thousands of happy women", "#1 in Cairo", "The best perfume in Egypt", "Best prices", "Rated 5 stars",
    "★★★★★", "Award winning", "Free returns", "أفضل الأسعار", "آلاف العملاء", "الأكثر مبيعاً", "استرجاع مجاني", "حائز على جائزة",
  ];

  for (const tagline of claims) {
    refuses("unproven_claim", {}, { tagline });
  }

  const honest = [
    "Best before the date on the jar.", "My mother is my number one customer.", "We do our best.", "Seamless leggings.",
    "Best worn in winter.", "The oil keeps best in a cool place.", "أفضل طريقة للغسل بالماء البارد", "نحن في شارع رقم 9",
  ];

  for (const tagline of honest) {
    assert.deepEqual(codes(run({}, { tagline })), [], tagline);
  }
});

test("discounts are refused only when no product has an old price", () => {
  for (const tagline of ["Big discounts this week", "50% off", "خصومات كبيرة", "وبخصم خاص"]) {
    refuses("false_discount", {}, { tagline });
  }

  const reduced = products.map((product, index) => (index === 0 ? { ...product, oldPrice: 900 } : product));
  assert.deepEqual(codes(run({}, { tagline: "50% off the tote", products: reduced })), []);
});

test("no emoji and at most one exclamation mark", () => {
  refuses("emoji", {}, { headline: "New bags 👜" });
  refuses("shouting", {}, { headline: "New!", tagline: "Now!" });
  assert.deepEqual(codes(run({}, { headline: "They are here!", tagline: "Cloth © 2026." })), []);
});

test("a design too close to another store is refused without naming it", () => {
  const sameBones = { ...good, palette: { ...good.palette, accent: "#8e1537" }, header: "bar" as const };
  refuses("too_close", {}, { otherDesigns: [choicesOf(sameBones)] });

  const sixAlike: StoreDesign = { ...good, hero: "index", grid: "catalog" };
  refuses("too_close", {}, { otherDesigns: [choicesOf(sixAlike)] });

  const otherColour = { ...sixAlike, palette: { ...good.palette, accent: "#c0471f" } };
  assert.deepEqual(codes(run({}, { otherDesigns: [choicesOf(otherColour)] })), []);
});

test("loud, long and photo-less designs only warn", () => {
  const loud = run(
    { texture: "dots", photoShape: "cut", lines: "bold" },
    { headline: "A very long headline about the small shop by the sea wall", coverUrl: null },
  );
  assert.deepEqual(loud.mustFix, []);
  assert.deepEqual(loud.warnings.map((issue) => issue.code).sort(), ["loud", "long_headline", "only_product_photos"].sort());
});

const veryDifferent: Partial<StoreDesign>[] = [
  { fonts: "poster", header: "bar", hero: "poster", cards: "overlay", grid: "mosaic", corners: "square", lines: "none", palette: { background: "#f4ede1", ink: "#14120f", accent: "#d8371f", highlight: "#e0a526" } },
  { fonts: "bookish", header: "centered", hero: "frame", cards: "boxed", grid: "spotlight", photoShape: "arch", palette: { background: "#2b1620", ink: "#f6e7dc", accent: "#e8a0a0", highlight: "#6e2b45" } },
  { fonts: "future", header: "masthead", hero: "collage", cards: "sticker", grid: "color-blocks", corners: "round", palette: { background: "#e1e8f2", ink: "#14213d", accent: "#1f4bd1", highlight: "#d97b29" } },
  { fonts: "archive", header: "masthead", hero: "index", cards: "plain", grid: "catalog", lines: "bold", palette: { background: "#fbfaf7", ink: "#111111", accent: "#0b6b74", highlight: "#e8985e" } },
  { fonts: "kufi", header: "bar", hero: "split", cards: "boxed", grid: "even", texture: "dots", palette: { background: "#102a43", ink: "#f3ead6", accent: "#e0a526", highlight: "#1f5070" } },
  { fonts: "friendly", header: "pill", hero: "product", cards: "tag", grid: "rail", palette: { background: "#eaf6ee", ink: "#10291c", accent: "#e4572e", highlight: "#4fbf95" } },
  { fonts: "deco", header: "centered", hero: "cinema", cards: "caption", grid: "even", spacing: "airy", palette: { background: "#1d2b2a", ink: "#f2efe6", accent: "#d98c74", highlight: "#47706a" } },
];

test("very different good designs and the three examples of the guide pass", () => {
  const others: DesignChoices[] = [];

  for (const design of veryDifferent) {
    const full = storeDesignSchema.parse({ ...good, ...design });
    assert.deepEqual(codes(run(full, { otherDesigns: others })), [], full.fonts);
    others.push(choicesOf(full));
  }

  const many = Array.from({ length: 6 }, (_, index) => ({ ...products[index % 4], id: String(index), category: ["A", "B", "C"][index % 3] }));

  for (const example of guideExamples) {
    const design = storeDesignSchema.parse(example.design);
    const input = { design, headline: example.headline, tagline: example.tagline, coverUrl: example.design.hero === "frame" ? COVER : null, products: many, otherDesigns: [] };
    assert.deepEqual(checkDesign(input).mustFix, [], design.name);
  }
});

test("a saved ready-style look shows its style and accent again in the preview", () => {
  const store = { style: "noir", accent: null, design: good, headline: "x", tagline: "y", coverUrl: null } as unknown as PublicStore;
  const look = { design: null, headline: "a", tagline: "b", coverUrl: null, style: "pop" as const, accent: "#123456" };
  const shown = overlayDraft(store, look);

  assert.deepEqual([shown.design, shown.style, shown.accent, shown.headline], [null, "pop", "#123456", "a"]);
  assert.equal(overlayDraft(store, { ...look, design: good, style: null, accent: null }).style, "noir");
});
