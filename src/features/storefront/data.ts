// What the store pages show, read through the cache. A store or product save clears the tag.
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { listPublicProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import { storeTag } from "../stores/cache";
import { getPublishedStore } from "../stores/service";
import { slugSchema, type PublicStore, type Store } from "../stores/types";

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
    style: store.style,
    accent: store.accent,
    headline: store.headline,
    tagline: store.tagline,
    coverUrl: store.coverUrl,
    deliveryFee: store.deliveryFee,
    seo: store.seo,
    pixels: store.pixels,
    design: store.design,
  };
}

async function readStorefront(slug: string): Promise<Storefront | null> {
  const store = await getPublishedStore(slug);

  if (!store) {
    return null;
  }

  return { store: toPublicStore(store), products: await listPublicProducts(store.id) };
}

export const loadStorefront = cache(async (slug: string): Promise<Storefront | null> => {
  const parsed = slugSchema.safeParse(slug);

  if (!parsed.success || parsed.data !== slug) {
    return null;
  }

  return unstable_cache(() => readStorefront(slug), ["storefront", "v3", slug], {
    tags: [storeTag(slug)],
    revalidate: 300,
  })();
});
