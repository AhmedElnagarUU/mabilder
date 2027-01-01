import assert from "node:assert/strict";
import { test } from "node:test";
import { isOfferHost, isReservedPageSlug, pagePreviewUrl, pageUrl } from "../../src/features/landing-pages/page-url";
import type { SavedPage } from "../../src/features/landing-pages/repository";
import { defaultTheme, mergeTemplate, starterSections, templateOrder } from "../../src/features/landing-pages/starters";
import { pageSectionsSchema, pageTemplates, pageThemes, type PageSection } from "../../src/features/landing-pages/types";
import { missingPartsOf, toLandingPage, toPublicPage } from "../../src/features/landing-pages/view";
import type { Product } from "../../src/features/products/types";
import { noPixels } from "../../src/features/stores/pixels";
import type { Store } from "../../src/features/stores/types";

const notLinked = { store: null, product: null };

function savedPage(overrides: Partial<SavedPage> = {}): SavedPage {
  return {
    id: "66b000000000000000000001",
    ownerId: "66b000000000000000000009",
    previewKey: "key",
    slug: "my-page",
    name: "My page",
    template: "beauty",
    theme: "rose",
    accent: null,
    locale: "en",
    productId: null,
    product: { name: "", description: "", price: 0, oldPrice: null, sizes: [], photos: [] },
    currency: "EGP",
    whatsapp: null,
    deliveryFee: 0,
    showWhatsapp: true,
    sections: starterSections("beauty", "en"),
    pixels: noPixels,
    published: false,
    stock: 0,
    previous: null,
    version: 1,
    createdAt: "2027-01-01T00:00:00.000Z",
    updatedAt: "2027-01-01T00:00:00.000Z",
    ...overrides,
  };
}

const store = {
  id: "66b000000000000000000002",
  ownerId: "66b000000000000000000009",
  slug: "nile",
  name: "Nile Shop",
  currency: "SAR",
  whatsapp: "+201001234567",
  deliveryFee: 500,
  published: true,
  closedReason: null,
  logo: null,
} as unknown as Store;

const product: Product = {
  id: "66b000000000000000000003",
  name: "Lamp",
  description: "",
  price: 9_000,
  oldPrice: null,
  stock: 73,
  sizes: [],
  category: "",
  photos: ["https://example.com/lamp.jpg"],
  active: true,
  seoTitle: "",
  seoDescription: "",
  createdAt: "2027-01-01T00:00:00.000Z",
};

test("every template starts with valid parts in its own order, in both languages", () => {
  for (const template of pageTemplates) {
    for (const locale of ["en", "ar"] as const) {
      const sections = starterSections(template, locale);

      assert.deepEqual(pageSectionsSchema.parse(sections), sections, `${template} ${locale}`);
      assert.deepEqual(sections.map(({ type }) => type), templateOrder[template]);
    }

    assert.ok(pageThemes.includes(defaultTheme(template)));
  }
});

test("starter words never hold a review, a fact about the product or a headline", () => {
  for (const section of pageTemplates.flatMap((template) => starterSections(template, "en"))) {
    if (section.type === "reviews" || section.type === "benefits" || section.type === "specs") {
      assert.deepEqual(section.items, []);
    }

    if (section.type === "hero") {
      assert.equal(section.headline, "");
    }
  }
});

test("another template keeps every word and adds the parts that are missing", () => {
  const story: PageSection = { type: "story", hidden: true, title: "Us", text: "We make lamps.", photo: null };
  const hero: PageSection = { type: "hero", headline: "Light", text: "", badge: "" };
  const order: PageSection = { type: "order", title: "Buy", note: "" };
  const merged = mergeTemplate([hero, story, order], "gadget", "en");

  assert.deepEqual(merged.map(({ type }) => type), [...templateOrder.gadget, "story"]);
  assert.deepEqual(merged.find(({ type }) => type === "story"), story);
  assert.deepEqual(merged[0], hero);
  assert.deepEqual(merged.find(({ type }) => type === "order"), order);
  pageSectionsSchema.parse(merged);
});

test("without a stores domain a page lives under /offer, and some names are kept free", () => {
  assert.ok(pageUrl("my-page").endsWith("/offer/my-page"));
  assert.ok(pagePreviewUrl("abc").endsWith("/offer/preview/abc"));
  assert.equal(isReservedPageSlug("preview"), true);
  assert.equal(isReservedPageSlug("my-page"), false);
  assert.equal(isOfferHost("go.example.com"), false);
  assert.equal(isOfferHost(null), false);
});

test("missing parts: a page of its own needs everything, a linked page a visible product", () => {
  assert.deepEqual(missingPartsOf(savedPage(), notLinked), ["headline", "product_name", "price", "photo", "whatsapp"]);

  const linked = savedPage({ productId: product.id });
  assert.deepEqual(missingPartsOf(linked, { store, product }), ["headline"]);
  assert.deepEqual(missingPartsOf(linked, { store, product: null }), ["headline", "product_gone"]);
  assert.deepEqual(missingPartsOf(linked, { store, product: { ...product, active: false } }), ["headline", "product_gone"]);
});

test("a linked page shows the store's terms, and customers never see the stock or the owner", () => {
  const linked = savedPage({ productId: product.id });
  const seller = toLandingPage(linked, { store, product });
  const shown = toPublicPage(linked, { store, product });

  assert.deepEqual([seller.linked, seller.currency, seller.deliveryFee, seller.product.stock], [true, "SAR", 500, 73]);
  assert.equal(shown.store?.name, "Nile Shop");
  assert.equal(shown.product.soldOut, false);
  assert.ok(!JSON.stringify(shown).includes("73"));
  assert.ok(!JSON.stringify(shown).includes(linked.ownerId));
  assert.equal(toPublicPage(linked, { store: { ...store, published: false }, product }).store, null);
  assert.equal(toPublicPage(savedPage(), notLinked).store, null);
});

test("with a stores domain, landing pages live under go.<domain> and never look like a store", () => {
  const modulePath = "../../src/features/landing-pages/page-url";
  const before = process.env.NEXT_PUBLIC_STORES_DOMAIN;
  process.env.NEXT_PUBLIC_STORES_DOMAIN = "example.com";
  delete require.cache[require.resolve(modulePath)];
  // The stores domain is read when the module loads.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const loaded = require(modulePath) as typeof import("../../src/features/landing-pages/page-url");
  process.env.NEXT_PUBLIC_STORES_DOMAIN = before ?? "";

  assert.equal(loaded.pageUrl("desk-lamp"), "https://go.example.com/desk-lamp");
  assert.equal(loaded.isOfferHost("go.example.com"), true);
  assert.equal(loaded.isOfferHost("nile.example.com"), false);
  assert.equal(loaded.isOfferHost("example.com"), false);
});
