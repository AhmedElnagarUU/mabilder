import { requireAccess } from "../billing/require-access";
import { clearStoreCache } from "../stores/cache";
import { getOwnerStore, invalidFromZod, setStoreEnding, type InvalidResult } from "../stores/service";
import type { PublicPageLink, Store } from "../stores/types";
import { freeSlug } from "../../shared/slug";
import { readyPages, takenAddresses, toReadyPage } from "./names";
import { deletePageRecord, findPage, findPages, savePage } from "./repository";
import { changePageSchema, createPageSchema, emptyPage, MAX_OWN_PAGES, type ListedPage, type StorePage } from "./types";
import { startingPage } from "./words";

export type StorePageResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: "store_not_found" | "page_not_found" | "page_limit" }
  | InvalidResult;

const storeNotFound = { ok: false, code: "store_not_found" } as const;
const notFound = { ok: false, code: "page_not_found" } as const;

// A ready page that was never saved still has its first words.
async function readPage(store: Store, slug: string): Promise<StorePage | null> {
  const ready = toReadyPage(slug);
  return (await findPage(store.id, slug)) ?? (ready && { slug, ...(await startingPage(ready, store.locale)) });
}

// The ready ones first, then the seller's own.
async function readPages(store: Store): Promise<ListedPage[]> {
  const saved = await findPages(store.id);
  const ready = await Promise.all(
    readyPages.map(async (slug) => ({
      ...(saved.find((page) => page.slug === slug) ?? { slug, ...(await startingPage(slug, store.locale)) }),
      ready: slug,
    })),
  );

  return [...ready, ...saved.filter((page) => !toReadyPage(page.slug)).map((page) => ({ ...page, ready: null }))];
}

export async function getOwnerPages(ownerId: string): Promise<{ store: Store; pages: ListedPage[] } | null> {
  const store = await getOwnerStore(ownerId);
  return store && { store, pages: await readPages(store) };
}

export async function createStorePage(ownerId: string, body: unknown): Promise<StorePageResult<StorePage>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return storeNotFound;
  }

  const parsed = createPageSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const own = (await findPages(store.id)).map(({ slug }) => slug).filter((slug) => !toReadyPage(slug));

  if (own.length >= MAX_OWN_PAGES) {
    return { ok: false, code: "page_limit" };
  }

  const page = { ...emptyPage, ...parsed.data, slug: freeSlug(parsed.data.title, new Set([...takenAddresses, ...own])) };
  await savePage(store.id, page);
  clearStoreCache(store.slug);

  return { ok: true, value: page };
}

export async function changeStorePage(ownerId: string, slug: string, body: unknown): Promise<StorePageResult<StorePage>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);
  const before = store && (await readPage(store, slug));

  if (!store || !before) {
    return notFound;
  }

  const parsed = changePageSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { contact, ...changes } = parsed.data;
  const page = { ...before, ...changes };
  await savePage(store.id, page);

  if (contact) {
    await setStoreEnding(ownerId, { ...store.ending, footer: { ...store.ending.footer, ...contact } });
  }

  clearStoreCache(store.slug);
  return { ok: true, value: page };
}

// A ready page cannot be deleted, only hidden.
export async function deleteStorePage(ownerId: string, slug: string): Promise<StorePageResult<true>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store || toReadyPage(slug) || !(await deletePageRecord(store.id, slug))) {
    return notFound;
  }

  clearStoreCache(store.slug);
  return { ok: true, value: true };
}

// The links of the pages customers may open, in the order of the menu.
export async function listPageLinks(storeId: string): Promise<PublicPageLink[]> {
  const shown = (await findPages(storeId)).filter((page) => page.shown);
  const ready = readyPages.flatMap((slug) => shown.filter((page) => page.slug === slug));

  return [...ready, ...shown.filter((page) => !toReadyPage(page.slug))].map(({ slug, title, inMenu, inFooter }) => ({ slug, title, inMenu, inFooter }));
}

export async function getShownPage(storeId: string, slug: string): Promise<StorePage | null> {
  const page = await findPage(storeId, slug);
  return page?.shown ? page : null;
}
