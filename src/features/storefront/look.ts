// The design a store is drawn with: its own, or else its ready look with the seller's colour.
import type { StoreDesign } from "../stores/design";
import { nichePhoto } from "../stores/niches";
import { readyDesigns } from "../stores/ready-designs";
import type { PublicProduct } from "../products/types";
import type { Store } from "../stores/types";
import { categoriesOf } from "./categories";

export function designOf(store: Pick<Store, "style" | "accent" | "design">): StoreDesign {
  if (store.design) {
    return store.design;
  }

  const ready = readyDesigns[store.style].design;
  const palette = store.accent ? { ...ready.palette, accent: store.accent } : ready.palette;

  return { ...ready, palette, name: store.style, sections: [{ type: "products" }] };
}

// A ready look has no sections of its own: they follow from its flow and from what the store sells.
export function sectionsOf(store: Pick<Store, "design" | "style">, products: PublicProduct[]): StoreDesign["sections"] {
  if (store.design) {
    return store.design.sections;
  }

  const highlight = products.length > 4 ? products.filter((product) => !product.soldOut).at(-1) : undefined;

  return readyDesigns[store.style].flow.flatMap((type): StoreDesign["sections"] => {
    if (type === "featured") {
      return highlight ? [{ type, productId: highlight.id }] : [];
    }

    return type === "categories" && categoriesOf(products).length < 2 ? [] : [{ type }];
  });
}

export function coverOf(store: Pick<Store, "coverUrl" | "category">): string {
  return store.coverUrl ?? nichePhoto(store.category);
}
