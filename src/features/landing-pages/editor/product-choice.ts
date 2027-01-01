import type { Product } from "@/features/products/types";
import { storeState } from "@/features/stores/state";
import { storeUrl } from "@/features/stores/store-url";
import type { Store, StoreCurrency } from "@/features/stores/types";
import type { PublicPage } from "../types";

// What the seller sees when choosing a product from the store.
export type ProductChoice = { id: string; name: string; photo: string; price: number };
// null: the seller has no store.
export type StoreProducts = { currency: StoreCurrency; products: ProductChoice[] } | null;

// Customers cannot open hidden products, so they are not offered.
export function toStoreProducts(owned: { store: { currency: StoreCurrency }; products: Product[] } | null): StoreProducts {
  return (
    owned && {
      currency: owned.store.currency,
      products: owned.products
        .filter((product) => product.active)
        .map(({ id, name, photos, price }) => ({ id, name, photo: photos[0], price })),
    }
  );
}

// The store as a linked page shows it: only while customers can open it.
export function toPageStore(store: Store | null): PublicPage["store"] {
  return store && storeState(store) === "open" ? { name: store.name, url: storeUrl(store.slug), logoUrl: store.logo?.url ?? null } : null;
}
