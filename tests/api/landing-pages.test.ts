import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { MAX_PAGES } from "../../src/features/landing-pages/types";
import { toStoredInput } from "../../src/features/products/types";
import { disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import {
  createPage,
  deletePage,
  getPage,
  linkPage,
  listPages,
  PAGE_PRICE,
  pageBody,
  pageProduct,
  patchPage,
  postPage,
  publishOwnPage,
  readPage,
  undoPage,
  withHeadline,
} from "./landing-page-fixtures";
import { addProduct, createOwner, createStore, patchStore, readCode, readProduct, updateUser, type Owner } from "./store-fixtures";

const DAY_MS = 24 * 60 * 60 * 1000;

let seller: Owner;
let other: Owner;

before(async () => {
  seller = await createOwner("Pages Seller");
  other = await createOwner("Pages Other");
});

after(disconnectFromDatabase);

test("a seller without a store makes a draft with the parts of its template", async () => {
  const page = await createPage(seller, { template: "story", locale: "ar" });

  assert.equal(page.published, false);
  assert.equal(page.linked, false);
  assert.equal(page.canUndo, false);
  assert.equal(page.version, 1);
  assert.equal(page.sections[1].type, "story");
  assert.ok(page.url.endsWith(page.slug));
  assert.ok(page.previewUrl.includes("/offer/preview/"));
  assert.deepEqual(page.missing, ["headline", "product_name", "price", "photo", "whatsapp"]);
  assert.deepEqual(await getPage(seller, page.id), page);
  assert.equal((await deletePage(seller, page.id)).status, 200);
});

test("signed-out requests get 401 and a wrong body 400", async () => {
  assert.equal((await request("/api/pages")).status, 401);
  assert.equal((await request("/api/pages", { method: "POST", body: pageBody() })).status, 401);

  for (const body of [{}, pageBody({ template: "nope" }), pageBody({ extra: 1 }), pageBody({ productId: "a", product: pageProduct() })]) {
    const response = await postPage(seller, body);
    assert.equal(response.status, 400);
    assert.equal(await readCode(response), "invalid_request");
  }

  assert.equal((await postPage(seller, pageBody({ product: pageProduct({ photos: ["javascript:alert(1)"] }) }))).status, 400);
});

test("10 pages at the same moment give exactly 5; deleting one frees its place", async () => {
  const owner = await createOwner("Pages Limit");
  const answers = await Promise.all(Array.from({ length: 10 }, () => postPage(owner, pageBody({ name: "Same Name" }))));
  const refused = answers.filter((response) => response.status !== 201);

  assert.equal(answers.length - refused.length, MAX_PAGES);

  for (const response of refused) {
    assert.equal(response.status, 409);
    assert.equal(await readCode(response), "page_limit");
  }

  const pages = await listPages(owner);
  assert.equal(pages.length, MAX_PAGES);
  assert.equal(new Set(pages.map((page) => page.slug)).size, MAX_PAGES);

  assert.equal((await deletePage(owner, pages[2].id)).status, 200);
  assert.equal((await postPage(owner, pageBody())).status, 201);
  assert.equal((await postPage(owner, pageBody())).status, 409);
});

test("another seller's page is 404 everywhere", async () => {
  const { id, version } = await createPage(seller);
  const cookie = other.cookie;
  const answers = await Promise.all([
    request(`/api/pages/${id}`, { cookie }),
    request(`/api/pages/${id}`, { method: "PATCH", cookie, body: { version, name: "Taken over" } }),
    request(`/api/pages/${id}`, { method: "DELETE", cookie }),
    request(`/api/pages/${id}/link`, { method: "POST", cookie, body: { version, linked: false } }),
    request(`/api/pages/${id}/undo`, { method: "POST", cookie }),
    request("/api/pages/not-an-id", { cookie }),
  ]);

  for (const response of answers) {
    assert.equal(response.status, 404);
    assert.equal(await readCode(response), "page_not_found");
  }

  assert.equal((await deletePage(seller, id)).status, 200);
});

test("only the first of two saves on one version is kept", async () => {
  const page = await createPage(seller);
  const answers = await Promise.all(
    ["One", "Two", "Three"].map((name) => patchPage(seller, page.id, { version: page.version, name: `Name ${name}` })),
  );

  assert.deepEqual(answers.map(({ status }) => status).sort(), [200, 409, 409]);
  assert.equal(await readCode(answers.find(({ status }) => status === 409) as Response), "page_changed");
  assert.equal((await getPage(seller, page.id)).version, 2);
  await deletePage(seller, page.id);
});

test("addresses: reserved and taken names are refused, an own one works", async () => {
  const owner = await createOwner("Pages Addresses");
  const first = await createPage(owner);
  const second = await createPage(owner);

  const reserved = await patchPage(owner, first.id, { slug: "preview" });
  assert.equal(reserved.status, 422);
  assert.equal(await readCode(reserved), "slug_reserved");

  const taken = await patchPage(owner, first.id, { slug: second.slug });
  assert.equal(taken.status, 409);
  assert.equal(await readCode(taken), "slug_taken");

  const slug = `mine-${Date.now()}`;
  assert.equal((await readPage(await patchPage(owner, first.id, { slug }))).slug, slug);
});

test("undo brings back the last content once, and never the stock or whether it is published", async () => {
  const owner = await createOwner("Pages Undo");
  const nothing = await undoPage(owner, (await createPage(owner)).id);
  assert.equal(nothing.status, 409);
  assert.equal(await readCode(nothing), "nothing_to_undo");

  const page = await publishOwnPage(owner);
  await readPage(await patchPage(owner, page.id, { name: "New name", product: pageProduct({ name: "Other Lamp", stock: 3 }) }));
  const offline = await readPage(await patchPage(owner, page.id, { published: false }));
  assert.equal(offline.canUndo, true);

  const undone = await readPage(await undoPage(owner, page.id));
  assert.equal(undone.name, page.name);
  assert.equal(undone.product.name, "Desk Lamp");
  assert.equal(undone.product.stock, 3);
  assert.equal(undone.published, false);
  assert.equal(undone.canUndo, false);
  assert.ok(undone.version > offline.version);
});

test("undo cannot break a page that is online", async () => {
  const owner = await createOwner("Pages Undo Online");
  const page = await createPage(owner, { product: pageProduct() });
  await readPage(await patchPage(owner, page.id, { whatsapp: "01001234567" }));
  await readPage(await patchPage(owner, page.id, { sections: withHeadline(page) }));
  await readPage(await patchPage(owner, page.id, { published: true }));

  const refused = await undoPage(owner, page.id);
  assert.equal(refused.status, 409);
  assert.deepEqual(((await refused.json()) as { missing: string[] }).missing, ["headline"]);
  assert.equal((await getPage(owner, page.id)).published, true);
});

test("publishing says what is missing, and a published page cannot lose it", async () => {
  const owner = await createOwner("Pages Publish");
  const draft = await createPage(owner);
  const refused = await patchPage(owner, draft.id, { published: true });
  const body = (await refused.json()) as { code: string; missing: string[] };

  assert.equal(refused.status, 409);
  assert.equal(body.code, "not_ready");
  assert.deepEqual(body.missing, ["headline", "product_name", "price", "photo", "whatsapp"]);
  assert.equal((await getPage(owner, draft.id)).published, false);

  const page = await publishOwnPage(owner);
  assert.equal(page.published, true);

  const broken = await patchPage(owner, page.id, { product: pageProduct({ photos: [] }) });
  assert.equal(broken.status, 409);
  assert.deepEqual(((await broken.json()) as { missing: string[] }).missing, ["photo"]);
  assert.equal((await getPage(owner, page.id)).product.photos.length, 1);
});

test("another template keeps the words; pixels change one by one", async () => {
  const page = await createPage(seller, { template: "gadget" });
  await readPage(await patchPage(seller, page.id, { sections: withHeadline(page, "Bright"), pixels: { ga4: "G-ABC12345" } }));
  const changed = await readPage(await patchPage(seller, page.id, { template: "story", pixels: { meta: "123456789012345" } }));
  const hero = changed.sections[0];

  assert.equal(hero.type === "hero" && hero.headline, "Bright");
  assert.equal(changed.sections[1].type, "story");
  assert.ok(changed.sections.some(({ type }) => type === "specs"));
  assert.equal(changed.pixels.ga4, "G-ABC12345");
  assert.equal(changed.pixels.meta, "123456789012345");
  await deletePage(seller, page.id);
});

test("with stockBefore a save changes the stock only by the difference", async () => {
  const page = await createPage(seller, { product: pageProduct({ stock: 10 }) });

  const more = await readPage(await patchPage(seller, page.id, { product: pageProduct({ stock: 15 }), stockBefore: 12 }));
  assert.equal(more.product.stock, 13);

  const fewer = await readPage(await patchPage(seller, page.id, { product: pageProduct({ stock: 0 }), stockBefore: 20 }));
  assert.equal(fewer.product.stock, 0);
  await deletePage(seller, page.id);
});

test("link and unlink keep the address; a linked page follows the store at once", async () => {
  const owner = await createOwner("Pages Link");
  const page = await createPage(owner, { product: pageProduct() });

  const noStore = await linkPage(owner, page.id, { linked: true, productId: "66b000000000000000000001" });
  assert.equal(noStore.status, 404);
  assert.equal(await readCode(noStore), "store_not_found");

  await createStore(owner, { currency: "SAR" });
  const product = await addProduct(owner, { stock: 7 });
  await patchStore(owner, { deliveryFee: 1_500 });

  const unknown = await linkPage(owner, page.id, { linked: true, productId: "66b000000000000000000001" });
  assert.equal(unknown.status, 404);
  assert.equal(await readCode(unknown), "product_not_found");

  const linked = await readPage(await linkPage(owner, page.id, { linked: true, productId: product.id }));
  assert.equal(linked.slug, page.slug);
  assert.deepEqual([linked.linked, linked.productId, linked.currency, linked.deliveryFee], [true, product.id, "SAR", 1_500]);
  assert.equal(linked.product.name, product.name);

  const body = { ...toStoredInput(product), price: 99_000, stock: 2 };
  const edited = await request(`/api/products/${product.id}`, { method: "PUT", cookie: owner.cookie, body });
  assert.equal(edited.status, 200, await edited.clone().text());
  const followed = await getPage(owner, page.id);
  assert.deepEqual([followed.product.price, followed.product.stock], [99_000, 2]);

  // The store's fields are not changed from here.
  const ignored = await readPage(await patchPage(owner, page.id, { deliveryFee: 1, product: pageProduct() }));
  assert.deepEqual([ignored.deliveryFee, ignored.product.price], [1_500, 99_000]);
  assert.equal((await readProduct(owner, product.id)).price, 99_000);

  const unlinked = await readPage(await linkPage(owner, page.id, { linked: false }));
  assert.equal(unlinked.slug, page.slug);
  assert.deepEqual(
    [unlinked.linked, unlinked.productId, unlinked.currency, unlinked.deliveryFee, unlinked.product.price, unlinked.product.stock],
    [false, null, "SAR", 1_500, 99_000, 2],
  );

  const undone = await readPage(await undoPage(owner, page.id));
  assert.equal(undone.linked, true);
});

test("a page linked to another seller's product is refused, and a deleted product is missing", async () => {
  const owner = await createOwner("Pages Gone Product");
  const stranger = await createOwner("Pages Stranger");
  await createStore(owner);
  await createStore(stranger);
  const foreign = await addProduct(stranger);
  const own = await addProduct(owner);

  const refused = await postPage(owner, pageBody({ productId: foreign.id }));
  assert.equal(refused.status, 404);
  assert.equal(await readCode(refused), "product_not_found");

  const page = await createPage(owner, { productId: own.id });
  assert.equal(page.product.price, own.price);
  assert.equal((await request(`/api/products/${own.id}`, { method: "DELETE", cookie: owner.cookie })).status, 200);
  assert.ok((await getPage(owner, page.id)).missing.includes("product_gone"));
});

test("after the trial pages can be read but not changed: 402", async () => {
  const owner = await createOwner("Pages Expired");
  const page = await createPage(owner, { product: pageProduct() });
  await patchPage(owner, page.id, { name: "Changed once" });
  await updateUser(owner, { $set: { createdAt: new Date(Date.now() - 40 * DAY_MS) } });

  const answers = [
    await postPage(owner, pageBody()),
    await patchPage(owner, page.id, { name: "After trial" }),
    await linkPage(owner, page.id, { linked: false }),
    await undoPage(owner, page.id),
    await deletePage(owner, page.id),
  ];

  for (const response of answers) {
    assert.equal(response.status, 402);
    assert.equal(await readCode(response), "subscription_required");
  }

  const [kept] = await listPages(owner);
  assert.deepEqual([kept.name, kept.product.price], ["Changed once", PAGE_PRICE]);
});
