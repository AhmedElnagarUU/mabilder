// What the store pages show, read through the cache. A store or product save clears the tag.
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { withCategories } from "../categories/service";
import { listPublicProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import { getShownPage, listPageLinks } from "../store-pages/service";
import type { StorePage } from "../store-pages/types";
import { storeTag } from "../stores/cache";
import { getClosedStoreLocale, getPublishedStore } from "../stores/service";
import { slugSchema, type PublicStore, type Store, type StoreLocale } from "../stores/types";

export type Storefront = { store: PublicStore; products: PublicProduct[] };

// An allow list, so a new private field never reaches customers by accident.
function toPublicStore(store: Store, { categories, pages }: Pick<PublicStore, "categories" | "pages">): PublicStore {
  return {
    id: store.id,
    slug: store.slug,
    name: store.name,
    category: store.category,
    locale: store.locale,
    currency: store.currency,
    whatsapp: store.whatsapp,
    showWhatsapp: store.showWhatsapp,
    style: store.style,
    accent: store.accent,
    headline: store.headline,
    tagline: store.tagline,
    coverUrl: store.coverUrl,
    deliveryFee: store.deliveryFee,
    shipping: store.shipping,
    seo: store.seo,
    pixels: store.pixels,
    design: store.design,
    logo: store.logo,
    ending: store.ending,
    categories,
    pages,
  };
}

async function readGoods(storeId: string) {
  const [goods, pages] = await Promise.all([listPublicProducts(storeId).then((products) => withCategories(storeId, products)), listPageLinks(storeId)]);
  return { ...goods, pages };
}

async function readStorefront(slug: string): Promise<Storefront | null> {
  const store = await getPublishedStore(slug);

  if (!store) {
    return null;
  }

  const goods = await readGoods(store.id);
  return { store: toPublicStore(store, goods), products: goods.products };
}

// For the signed-in seller's own views of their store, published or not.
export async function loadOwnStorefront(store: Store): Promise<Storefront> {
  const goods = await unstable_cache(() => readGoods(store.id), ["store-goods", "v1", store.id], {
    tags: [storeTag(store.slug)],
    revalidate: 300,
  })();

  return { store: toPublicStore(store, goods), products: goods.products };
}

function isSlug(slug: string): boolean {
  return slugSchema.safeParse(slug).data === slug;
}

// Asked only when there is no storefront. The same tag, so publishing opens the store at once.
export async function loadClosedStoreLocale(slug: string): Promise<StoreLocale | null> {
  if (!isSlug(slug)) {
    return null;
  }

  return unstable_cache(() => getClosedStoreLocale(slug), ["storefront-closed", "v1", slug], {
    tags: [storeTag(slug)],
    revalidate: 300,
  })();
}

export const loadStorefront = cache(async (slug: string): Promise<Storefront | null> => {
  if (!isSlug(slug)) {
    return null;
  }

  // Raise the number, and the one in loadOwnStorefront, when PublicStore or PublicProduct changes: pages would read data saved in the old shape.
  return unstable_cache(() => readStorefront(slug), ["storefront", "v10", slug], {
    tags: [storeTag(slug)],
    revalidate: 300,
  })();
});

// The words of one page. null: there is none at this address, or it is hidden.
export const loadStorePage = cache(async ({ id, slug, pages }: Pick<PublicStore, "id" | "slug" | "pages">, page: string): Promise<StorePage | null> => {
  if (!pages.some((link) => link.slug === page)) {
    return null;
  }

  return unstable_cache(() => getShownPage(id, page), ["store-page", "v1", id, page], { tags: [storeTag(slug)], revalidate: 300 })();
});
