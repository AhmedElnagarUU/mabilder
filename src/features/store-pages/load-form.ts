// What the form of a page needs: its words, the categories its button may open, and the store's address for the Google preview.
import { getOwnerCategories } from "../categories/service";
import { storeUrl } from "../stores/store-url";
import type { Store } from "../stores/types";
import type { PageContact } from "./live-preview";
import type { PageTemplate } from "./names";
import { getOwnerPages } from "./service";
import type { PageContent } from "./types";
import { startingPage } from "./words";

async function withStore(ownerId: string, store: Store, slug: string | null, page: PageContent) {
  const categories = (await getOwnerCategories(ownerId))?.categories ?? [];
  const { address, hours, instagram } = store.ending.footer;
  const contact: PageContact | null = slug === "contact" ? { address, hours, instagram } : null;

  return {
    slug, page, contact,
    categories: categories.map((category) => ({ name: category.name, slug: category.slug })),
    store: { name: store.name, url: storeUrl(store.slug) },
  };
}

// null: no store, or no such page.
export async function loadPageForm(ownerId: string, slug: string) {
  const owned = await getOwnerPages(ownerId);
  const page = owned?.pages.find((item) => item.slug === slug);

  return owned && page ? withStore(ownerId, owned.store, slug, page) : null;
}

export async function loadNewPageForm(ownerId: string, template: PageTemplate) {
  const owned = await getOwnerPages(ownerId);
  return owned && withStore(ownerId, owned.store, null, await startingPage(template, owned.store.locale));
}
