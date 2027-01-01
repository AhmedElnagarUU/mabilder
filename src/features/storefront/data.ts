// What the store pages show, read through the cache. A store or product save clears the tag.
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { listPublicProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import { storeTag } from "../stores/cache";
import { getClosedStoreLocale, getPublishedStore } from "../stores/service";
import { slugSchema, type PublicStore, type Store, type StoreLocale } from "../stores/types";

export type Storefront = { store: PublicStore; products: PublicProduct[] };

// An allow list, so a new private field never reaches customers by accident.
export function toPublicStore(store: Store): PublicStore {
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
  };
}

async function readStorefront(slug: string): Promise<Storefront | null> {
  const store = await getPublishedStore(slug);

  if (!store) {
    return null;
  }

  return { store: toPublicStore(store), products: await listPublicProducts(store.id) };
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

// For the signed-in seller's own views of their store, published or not.
export function loadStoreProducts({ id, slug }: Pick<Store, "id" | "slug">): Promise<PublicProduct[]> {
  return unstable_cache(() => listPublicProducts(id), ["store-products", "v1", id], {
    tags: [storeTag(slug)],
    revalidate: 300,
  })();
}

export const loadStorefront = cache(async (slug: string): Promise<Storefront | null> => {
  if (!isSlug(slug)) {
    return null;
  }

  // Raise the number, and the one in loadStoreProducts, when PublicStore or PublicProduct changes: pages would read data saved in the old shape.
  return unstable_cache(() => readStorefront(slug), ["storefront", "v9", slug], {
    tags: [storeTag(slug)],
    revalidate: 300,
  })();
});
