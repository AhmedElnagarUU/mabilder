import assert from "node:assert/strict";
import { test } from "node:test";
import { checkDesign, type CheckInput } from "../../src/features/designs/checks";
import { guideExamples } from "../../src/features/designs/guide-examples";
import { overlayDraft } from "../../src/features/designs/overlay";
import { normalizeText, phraseFinder } from "../../src/features/designs/text-match";
import { designChoiceNames, storeDesignSchema, type DesignChoices, type StoreDesign } from "../../src/features/stores/design";
import { readyDesigns } from "../../src/features/stores/ready-designs";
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
  palette: { background: "#eef1ea", ink: "#14211b", accent: "#2f5d46", soft: "#e2e7dd" },
  fonts: "clean",
  header: "classic",
  hero: "editorial",
  categories: "tiles",
  cards: "clean",
  grid: "lead",
  photoRatio: "portrait",
  corners: "soft",
  spacing: "normal",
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
  refuses("same_colors", { palette: { ...palette, soft: "#31603f" } });
  // soft is quiet: it may be the page colour itself.
  assert.deepEqual(codes(run({ palette: { ...palette, soft: palette.background } })), []);
});

const cream = { background: "#f5efe4", ink: "#211c17", accent: "#b4532a", soft: "#ece4d6" };

test("the well-known machine looks are refused", () => {
  refuses("generic_look", { palette: { ...good.palette, background: "#ffffff", accent: "#6d28d9" } });
  refuses("generic_look", { fonts: "didone", palette: cream });
  refuses("generic_look", { fonts: "literary", palette: { background: "#0b0b0b", ink: "#f4f1ea", accent: "#a6e81c", soft: "#1d1d1d" } });
  // The same cream and terracotta with a type that is not a serif is allowed.
  assert.deepEqual(codes(run({ fonts: "clean", palette: cream })), []);
});

test("no ready look counts as a machine look or has faint text", () => {
  for (const [name, { design: ready }] of Object.entries(readyDesigns)) {
    const result = run({ ...ready, sections: good.sections });
    assert.ok(!result.mustFix.some((issue) => issue.path === "design.palette" || issue.code === "faint_text"), name);
  }
});

test("a ready style in other colours is refused", () => {
  const { fonts, header, hero, cards, grid, photoRatio, corners } = readyDesigns.hearth.design;
  refuses("generic_look", { fonts, header, hero, cards, grid, photoRatio, corners });
});

test("parts must fit the photos and products", () => {
  for (const hero of ["product", "alone", "sheet"] as const) {
    refuses("hero_needs_photo", { hero }, { products: [] });
    assert.deepEqual(codes(run({ hero }, { products: products.slice(0, 1) })), []);
  }

  for (const hero of ["split", "duo"] as const) {
    refuses("retired_hero", { hero });
  }

  refuses("grid_needs_products", { grid: "rail" }, { products: products.slice(0, 3) });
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
  refuses("worn_phrase", { sections: [{ type: "products" }, { type: "banner", title: "New", text: "Timeless elegance", photoUrl: COVER }] });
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
  const sameBones = { ...good, palette: { ...good.palette, accent: "#8e1537" }, corners: "round" as const };
  refuses("too_close", {}, { otherDesigns: [choicesOf(sameBones)] });

  const sevenAlike: StoreDesign = { ...good, hero: "split", grid: "even" };
  refuses("too_close", {}, { otherDesigns: [choicesOf(sevenAlike)] });

  const otherColour = { ...sevenAlike, palette: { ...good.palette, accent: "#c0471f" } };
  assert.deepEqual(codes(run({}, { otherDesigns: [choicesOf(otherColour)] })), []);
});

test("a long headline and a sample cover only warn", () => {
  const result = run({}, { headline: "A very long headline about the small shop by the sea wall", coverUrl: null });
  assert.deepEqual(result.mustFix, []);
  assert.deepEqual(result.warnings.map((issue) => issue.code), ["long_headline", "sample_cover"]);
  assert.deepEqual(run({ hero: "product" }, { coverUrl: null }).warnings, []);
});

const veryDifferent: Partial<StoreDesign>[] = [
  { fonts: "sport", header: "overlay", hero: "cover", cards: "overlay", grid: "rail", corners: "square" },
  { fonts: "didone", header: "centered", hero: "fade", cards: "centered", grid: "large", palette: { background: "#2b1620", ink: "#f6e7dc", accent: "#e8a0a0", soft: "#3a2230" } },
  { fonts: "geometric", header: "boxed", hero: "card", cards: "quick", grid: "even", corners: "round" },
  { fonts: "tech", header: "classic", hero: "product", cards: "framed", grid: "even", palette: { background: "#f7f8fa", ink: "#0f1420", accent: "#0b6b74", soft: "#e7ebf2" } },
  { fonts: "literary", header: "centered", hero: "hang", cards: "clean", grid: "lead", spacing: "airy" },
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
    const coverUrl = example.design.hero === "cover" ? COVER : null;
    const input = { design, headline: example.headline, tagline: example.tagline, coverUrl, products: many, otherDesigns: [] };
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
