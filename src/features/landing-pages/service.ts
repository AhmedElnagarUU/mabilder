import { randomBytes } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { isUserInactive } from "../auth/inactive";
import { requireAccess } from "../billing/require-access";
import { getOwnerProduct, getOwnerProducts } from "../products/service";
import { stockBeforeSchema } from "../products/types";
import { noPixels } from "../stores/pixels";
import { getOwnerStore, invalidFromZod, slugCandidate, type InvalidResult } from "../stores/service";
import type { Store } from "../stores/types";
import { isReservedPageSlug } from "./page-url";
import {
  decrementPageStock,
  deletePageRecord,
  findOwnerPage,
  findOwnerPages,
  findPageByPreviewKey,
  findPublishedPage,
  incrementPageStock,
  insertPage,
  toContent,
  updatePageRecord,
  type NewPage,
  type PageChanges,
  type PageContent,
  type SavedPage,
} from "./repository";
import { defaultTheme, mergeTemplate, starterSections } from "./starters";
import {
  createPageSchema,
  linkPageSchema,
  pageProductSchema,
  updatePageSchema,
  type CreatePageInput,
  type LandingPage,
  type MissingPart,
  type PageProduct,
  type PublicPage,
  type UpdatePageInput,
} from "./types";
import { missingPartsOf, productOf, toLandingPage, toPublicPage, type StoreSide } from "./view";

export type PageFailureCode =
  | "page_not_found"
  | "page_limit"
  | "page_changed"
  | "slug_taken"
  | "slug_reserved"
  | "store_not_found"
  | "product_not_found"
  | "nothing_to_undo";

export type PageResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: PageFailureCode }
  | { ok: false; code: "not_ready"; missing: MissingPart[] }
  | InvalidResult;

const SLUG_ATTEMPTS = 5;
const PREVIEW_KEY_BYTES = 18;
const notLinked: StoreSide = { store: null, product: null };

function failed(code: PageFailureCode): { ok: false; code: PageFailureCode } {
  return { ok: false, code };
}

async function readStoreSide(ownerId: string, productId: string | null): Promise<StoreSide> {
  if (productId === null) {
    return notLinked;
  }

  const [store, product] = await Promise.all([getOwnerStore(ownerId), getOwnerProduct(ownerId, productId)]);
  return { store, product };
}

async function toResult(page: SavedPage): Promise<PageResult<LandingPage>> {
  return { ok: true, value: toLandingPage(page, await readStoreSide(page.ownerId, page.productId)) };
}

export async function listPages(userId: string): Promise<LandingPage[]> {
  const pages = await findOwnerPages(userId);
  const owned = pages.some((page) => page.productId !== null) ? await getOwnerProducts(userId) : null;

  return pages.map((page) => {
    const product = owned?.products.find((candidate) => candidate.id === page.productId) ?? null;
    return toLandingPage(page, page.productId === null ? notLinked : { store: owned?.store ?? null, product });
  });
}

export async function getPage(userId: string, id: string): Promise<LandingPage | null> {
  const page = await findOwnerPage(userId, id);
  return page && toLandingPage(page, await readStoreSide(userId, page.productId));
}

// The seller's own number and fee are filled in when a store already holds them.
function toNewPage(userId: string, input: CreatePageInput, store: Store | null): Omit<NewPage, "slug"> {
  const { stock, ...product } = input.product ?? pageProductSchema.parse({});

  return {
    ownerId: userId,
    previewKey: randomBytes(PREVIEW_KEY_BYTES).toString("base64url"),
    name: input.name,
    template: input.template,
    theme: input.theme ?? defaultTheme(input.template),
    accent: null,
    locale: input.locale,
    productId: input.productId ?? null,
    product,
    stock,
    currency: store?.currency ?? "EGP",
    whatsapp: store?.whatsapp ?? null,
    deliveryFee: store?.deliveryFee ?? 0,
    showWhatsapp: true,
    sections: starterSections(input.template, input.locale),
    pixels: noPixels,
  };
}

export async function createPage(userId: string, body: unknown): Promise<PageResult<LandingPage>> {
  await requireAccess(userId);

  const parsed = createPageSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const store = await getOwnerStore(userId);
  const { productId, name } = parsed.data;

  if (productId && !store) {
    return failed("store_not_found");
  }

  if (productId && !(await getOwnerProduct(userId, productId))) {
    return failed("product_not_found");
  }

  const page = toNewPage(userId, parsed.data, store);

  for (let attempt = 0; attempt < SLUG_ATTEMPTS; attempt += 1) {
    const slug = slugCandidate(name, attempt, isReservedPageSlug, "page");
    const created = await insertPage({ ...page, slug });

    if (created === "page_limit") {
      return failed("page_limit");
    }

    if (created !== "slug_taken") {
      return toResult(created);
    }
  }

  return failed("slug_taken");
}

type Save = { content?: Partial<PageContent>; published?: boolean; stock?: PageChanges["stock"]; undo?: boolean };

// A page goes online only when nothing is missing, and no save may break a page that is online.
async function findBlockingParts(page: SavedPage, next: SavedPage, publishing: boolean): Promise<MissingPart[]> {
  if (!next.published) {
    return [];
  }

  const missing = missingPartsOf(next, await readStoreSide(next.ownerId, next.productId));

  if (missing.length === 0 || publishing) {
    return missing;
  }

  // The store product may be gone already: the seller can still change the rest of the page.
  const before = missingPartsOf(page, await readStoreSide(page.ownerId, page.productId));
  return missing.some((part) => !before.includes(part)) ? missing : [];
}

async function savePage(page: SavedPage, save: Save): Promise<PageResult<LandingPage>> {
  const before = toContent(page);
  const content = { ...before, ...save.content };
  const published = save.published ?? page.published;
  const missing = await findBlockingParts(page, { ...page, ...content, published }, save.published === true);

  if (missing.length > 0) {
    return { ok: false, code: "not_ready", missing };
  }

  const kept = isDeepStrictEqual(before, content) ? page.previous : before;
  const previous = save.undo ? null : kept;
  const updated = await updatePageRecord(page, { content, published, previous, stock: save.stock });

  if (updated === "slug_taken") {
    return failed("slug_taken");
  }

  if (!updated) {
    return failed((await findOwnerPage(page.ownerId, page.id)) ? "page_changed" : "page_not_found");
  }

  return toResult(updated);
}

// As in a product save: the stock the seller saw, sent next to the fields.
function splitStockBefore(body: unknown): { stockBefore: unknown; fields: unknown } {
  if (typeof body !== "object" || body === null) {
    return { stockBefore: undefined, fields: body };
  }

  const { stockBefore, ...fields } = body as Record<string, unknown>;
  return { stockBefore, fields };
}

function toStockChange(stock: number, stockBefore: number | undefined): PageChanges["stock"] {
  return stockBefore === undefined ? { set: stock } : { change: stock - stockBefore };
}

// Only the fields that were sent.
function sent<Fields extends object>(fields: Fields): Partial<Fields> {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as Partial<Fields>;
}

function toSections(page: SavedPage, { sections = page.sections, template, locale = page.locale }: UpdatePageInput) {
  return template && template !== page.template ? mergeTemplate(sections, template, locale) : sections;
}

// The product and the selling terms of a linked page are the store's, so they are not saved here.
function toSave(page: SavedPage, input: UpdatePageInput, stockBefore: number | undefined): Save {
  const { name, template, theme, accent, locale, slug, showWhatsapp, published, currency, whatsapp, deliveryFee } = input;
  const content: Partial<PageContent> = {
    ...sent({ name, template, theme, accent, locale, slug, showWhatsapp }),
    sections: toSections(page, input),
    pixels: { ...page.pixels, ...sent(input.pixels ?? {}) },
  };

  if (page.productId !== null) {
    return { content, published };
  }

  Object.assign(content, sent({ currency, whatsapp, deliveryFee }));

  if (!input.product) {
    return { content, published };
  }

  const { stock, ...product } = input.product;
  return { content: { ...content, product }, published, stock: toStockChange(stock, stockBefore) };
}

export async function updatePage(userId: string, id: string, body: unknown): Promise<PageResult<LandingPage>> {
  await requireAccess(userId);

  const page = await findOwnerPage(userId, id);

  if (!page) {
    return failed("page_not_found");
  }

  const { stockBefore, fields } = splitStockBefore(body);
  const parsed = updatePageSchema.safeParse(fields);
  const before = stockBeforeSchema.safeParse(stockBefore);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  if (!before.success) {
    return invalidFromZod(before.error);
  }

  const { version, slug } = parsed.data;

  if (version !== page.version) {
    return failed("page_changed");
  }

  if (slug !== undefined && slug !== page.slug && isReservedPageSlug(slug)) {
    return failed("slug_reserved");
  }

  return savePage(page, toSave(page, parsed.data, before.data));
}

async function linkToProduct(page: SavedPage, productId: string): Promise<PageResult<LandingPage>> {
  const { store, product } = await readStoreSide(page.ownerId, productId);

  if (!store) {
    return failed("store_not_found");
  }

  return product ? savePage(page, { content: { productId } }) : failed("product_not_found");
}

// The page keeps selling the same thing, now on its own copy.
async function unlink(page: SavedPage): Promise<PageResult<LandingPage>> {
  const { store, product } = await readStoreSide(page.ownerId, page.productId);
  const { stock, ...copied } = productOf(page, { store, product });

  return savePage(page, {
    content: {
      productId: null,
      ...(product && { product: copied }),
      ...(store && { currency: store.currency, whatsapp: store.whatsapp, deliveryFee: store.deliveryFee }),
    },
    ...(product && { stock: { set: stock } }),
  });
}

export async function linkPage(userId: string, id: string, body: unknown): Promise<PageResult<LandingPage>> {
  await requireAccess(userId);

  const page = await findOwnerPage(userId, id);

  if (!page) {
    return failed("page_not_found");
  }

  const parsed = linkPageSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  if (parsed.data.version !== page.version) {
    return failed("page_changed");
  }

  if (parsed.data.linked) {
    return linkToProduct(page, parsed.data.productId);
  }

  return page.productId === null ? toResult(page) : unlink(page);
}

// Brings back the content before the last change. Stock and published stay as they are now.
export async function undoPage(userId: string, id: string): Promise<PageResult<LandingPage>> {
  await requireAccess(userId);

  const page = await findOwnerPage(userId, id);

  if (!page) {
    return failed("page_not_found");
  }

  return page.previous ? savePage(page, { content: page.previous, undo: true }) : failed("nothing_to_undo");
}

export async function deletePage(userId: string, id: string): Promise<PageResult<null>> {
  await requireAccess(userId);
  return (await deletePageRecord(userId, id)) ? { ok: true, value: null } : failed("page_not_found");
}

// null when customers may not see it: the owner is deactivated, or BOCHKE closed the owner's store. That closes
// every page of the seller, linked or not.
async function readOpenSide(page: SavedPage): Promise<StoreSide | null> {
  const [inactive, store] = await Promise.all([isUserInactive(page.ownerId), getOwnerStore(page.ownerId)]);
  return inactive || store?.closedReason ? null : readStoreSide(page.ownerId, page.productId);
}

async function findLivePage(slug: string): Promise<{ page: SavedPage; side: StoreSide } | null> {
  const page = await findPublishedPage(slug);
  const side = page && (await readOpenSide(page));

  return page && side && missingPartsOf(page, side).length === 0 ? { page, side } : null;
}

// Never cached, so a change in the store or the page shows at once.
export async function getPublicPage(slug: string): Promise<PublicPage | null> {
  const live = await findLivePage(slug);
  return live && toPublicPage(live.page, live.side);
}

export async function getPreviewPage(previewKey: string): Promise<PublicPage | null> {
  const page = await findPageByPreviewKey(previewKey);
  const side = page && (await readOpenSide(page));

  return page && side && toPublicPage(page, side);
}

// For the order service only. productId is the page's own id while it is not linked.
export type PageSale = { ownerId: string; page: PublicPage; productId: string; product: PageProduct };

export async function getPageSale(slug: string): Promise<PageSale | null> {
  const live = await findLivePage(slug);

  return (
    live && {
      ownerId: live.page.ownerId,
      page: toPublicPage(live.page, live.side),
      productId: live.page.productId ?? live.page.id,
      product: productOf(live.page, live.side),
    }
  );
}

export function reservePageStock(pageId: string, quantity: number): Promise<{ remaining: number } | null> {
  return decrementPageStock(pageId, quantity);
}

export function returnPageStock(pageId: string, quantity: number): Promise<void> {
  return incrementPageStock(pageId, quantity);
}
