import assert from "node:assert/strict";
import { test } from "node:test";
import { readPixelId, readVerification } from "../../src/features/shop/pixel-id";
import { readSeoDraft, toSeoDraft } from "../../src/features/shop/seo-draft";
import { platformCalls } from "../../src/features/storefront/pixels/events";
import { pixelSnippets } from "../../src/features/storefront/pixels/snippets";
import { categoryJsonLd, productJsonLd, storeJsonLd, toJsonLdText } from "../../src/features/storefront/seo/json-ld";
import { sitemapXml, storeRobotsText, storeSitemapUrls } from "../../src/features/storefront/seo/sitemap";
import { emptySeo, noPixels, pixelsSchema, seoSchema } from "../../src/features/stores/marketing";
import type { PublicProduct } from "../../src/features/products/types";
import type { PublicStore } from "../../src/features/stores/types";

const hostile = "</script><script>alert(1)</script>";
const uuid = "12ab34cd-12ab-34cd-56ef-1234567890ab";

const store = {
  id: "s1", slug: "nile", name: hostile, locale: "en", currency: "KWD", tagline: "", coverUrl: null, seo: emptySeo,
  categories: [{ name: "شنط", slug: "شنط", photoUrl: "https://a.example/b.jpg", description: hostile, seoTitle: "", seoDescription: "" }],
} as unknown as PublicStore;

const product = {
  id: "p1", name: hostile, description: "Linen", price: 12_500, photos: ["https://example.com/a.jpg"],
  soldOut: true, seoTitle: "", seoDescription: "",
} as PublicProduct;

test("pixel ids are taken only in their exact shapes", () => {
  const good = { meta: "123456789012345", tiktok: "C4ABCDEFGHIJ12345678", snapchat: uuid, ga4: "G-ABC1234567", clarity: "abcde12345" };
  assert.ok(pixelsSchema.safeParse(good).success);

  for (const [name, value] of Object.entries(good)) {
    assert.ok(!pixelsSchema.safeParse({ [name]: `${value}');alert(1)//` }).success, name);
  }

  assert.ok(!pixelsSchema.safeParse({ gtm: "GTM-ABC123" }).success);
  assert.ok(!seoSchema.safeParse({ googleVerification: `"><script>${"a".repeat(20)}` }).success);
});

test("a pasted snippet gives its id only when exactly one is in it", () => {
  const meta = "fbq('init', '123456789012345');</script><noscript><img src='https://www.facebook.com/tr?id=123456789012345&ev=PageView'/>";
  assert.equal(readPixelId("meta", meta), "123456789012345");
  assert.equal(readPixelId("meta", `${meta} fbq('init','999999999999999')`), undefined);
  assert.equal(readPixelId("tiktok", "ttq.load('C4ABCDEFGHIJ12345678'); ttq.page();"), "C4ABCDEFGHIJ12345678");
  assert.equal(readPixelId("ga4", '<script src="https://www.googletagmanager.com/gtag/js?id=G-ABC1234567"></script> gtag(\'config\', \'G-ABC1234567\');'), "G-ABC1234567");
  assert.equal(readPixelId("snapchat", `snaptr('init', '${uuid}', {});`), uuid);
  assert.equal(readPixelId("clarity", '(window, document, "clarity", "script", "abcde12345");'), "abcde12345");
  assert.equal(readPixelId("clarity", "function insert(document) { return document }"), undefined);
  assert.equal(readPixelId("ga4", "  "), null);
  assert.equal(readPixelId("meta", "hello"), undefined);
  assert.equal(readVerification('<meta name="google-site-verification" content="abc_DEF-123456789012345" />'), "abc_DEF-123456789012345");
});

test("the search form sends only what changed and names bad fields", () => {
  const draft = toSeoDraft(emptySeo);
  assert.deepEqual(readSeoDraft(emptySeo, draft), { ok: true, changes: {} });
  assert.deepEqual(readSeoDraft(emptySeo, { ...draft, title: " Linen " }), { ok: true, changes: { title: "Linen" } });
  assert.deepEqual(readSeoDraft(emptySeo, { ...draft, googleVerification: "short" }), { ok: false, fields: ["googleVerification"] });
});

test("snippets are built only for valid ids", () => {
  assert.deepEqual(pixelSnippets(noPixels), []);
  assert.deepEqual(pixelSnippets({ ...noPixels, ga4: "G-ABC');alert(1)//" }), []);

  const [meta] = pixelSnippets({ ...noPixels, meta: "123456789012345" });
  assert.match(meta.code, /fbq\.disablePushState = true;[\s\S]*fbq\('init', "123456789012345"\)/);
  assert.doesNotMatch(meta.code, /PageView/);
});

test("structured data cannot close its script and never claims ratings", () => {
  const text = [...storeJsonLd(store), ...productJsonLd(store, product), ...categoryJsonLd(store, store.categories[0])].map(toJsonLdText).join("");
  assert.ok(!text.includes("<"));
  assert.ok(!/rating|review/i.test(text));

  const [data] = productJsonLd(store, product) as { offers: Record<string, string>; name: string }[];
  assert.equal(data.offers.price, "12.500");
  assert.equal(data.offers.priceCurrency, "KWD");
  assert.equal(data.offers.availability, "https://schema.org/OutOfStock");
  assert.equal(JSON.parse(toJsonLdText(data)).name, hostile);
});

test("the path of a product goes through its category", () => {
  const path = (category: string) =>
    (productJsonLd(store, { ...product, category })[1] as { itemListElement: { name: string; item: string }[] }).itemListElement;

  assert.deepEqual(path("").map(({ name }) => name), [store.name, product.name]);
  assert.deepEqual(path("شنط").map(({ name }) => name), [store.name, "شنط", product.name]);
  assert.match(path("شنط")[1].item, /\/c\/%D8%B4%D9%86%D8%B7$/);
});

test("sitemap addresses are escaped and robots names the store's sitemap", () => {
  const xml = sitemapXml(storeSitemapUrls("https://a.example/?x=1&y=<2>", ["/p/p1"]));
  assert.ok(xml.includes("<loc>https://a.example/?x=1&amp;y=&lt;2&gt;</loc>"));
  assert.ok(xml.includes("/p/p1</loc>"));
  assert.match(storeRobotsText("https://a.example"), /Sitemap: https:\/\/a\.example\/sitemap\.xml/);
});

test("each platform gets its own event names, money in normal units and the order as event id", () => {
  const context = { storeId: "s1", currency: "EGP" } as const;
  const calls = platformCalls({ name: "purchase", amount: 30_050, ids: ["p1"], orderNumber: 7 }, context);

  assert.deepEqual(calls.meta, ["track", "Purchase", { value: 300.5, currency: "EGP", content_ids: ["p1"], content_type: "product" }, { eventID: "s1-7" }]);
  assert.deepEqual(calls.tiktok?.slice(3), [{ event_id: "s1-7" }]);
  assert.equal(calls.snapchat?.[1], "PURCHASE");
  assert.deepEqual(calls.ga4, ["event", "purchase", { value: 300.5, currency: "EGP", items: [{ item_id: "p1" }], transaction_id: "s1-7" }]);
  assert.deepEqual(calls.clarity, ["event", "purchase"]);

  const added = platformCalls({ name: "add_to_cart", amount: 100, ids: ["p1"] }, context);
  assert.deepEqual([added.meta?.[1], added.tiktok?.[1], added.snapchat?.[1], added.ga4?.[1]], ["AddToCart", "AddToCart", "ADD_CART", "add_to_cart"]);
  assert.deepEqual(Object.keys(platformCalls({ name: "page_view" }, context)), ["meta", "snapchat"]);
});
