// A design the seller makes by hand on the Customize page: where it starts, and what it must pass.
import { storeDesignSchema, type StoreDesign } from "../stores/design";
import type { PublicProduct } from "../products/types";
import type { Store } from "../stores/types";
import { designOf, sectionsOf } from "../storefront/look";
import { checkOwnColors } from "./check-colors";
import { checkGrid, checkHero, type CheckedProduct } from "./check-parts";
import type { Issue, OwnContent } from "./types";

// What the store shows now, written out as a full design. A product that is gone is left out.
export function startContent(store: Store, products: PublicProduct[], name: string): OwnContent {
  const sections = sectionsOf(store, products).filter(
    (section) => section.type !== "featured" || products.some((product) => product.id === section.productId),
  );
  const design = storeDesignSchema.parse({ ...designOf(store), name: store.design?.name ?? name, sections });

  // A look may be waiting for products the shop does not have yet.
  if (checkHero(design, products).length > 0) {
    design.hero = "cover";
  }

  if (checkGrid(design, products).length > 0) {
    design.grid = "even";
  }

  return { design, headline: store.headline, tagline: store.tagline, coverUrl: store.coverUrl, logo: store.logo, ending: store.ending };
}

// Taste is the seller's own. Only what customers could not read or see is refused.
export function checkOwnDesign(design: StoreDesign, products: Pick<CheckedProduct, "photos">[]): Issue[] {
  return [...checkOwnColors(design.palette), ...checkHero(design, products), ...checkGrid(design, products)];
}
