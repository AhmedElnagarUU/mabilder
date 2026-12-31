// Do the chosen parts fit this shop's products and photos.
import type { PublicProduct } from "../products/types";
import type { StoreDesign } from "../stores/design";
import type { Issue } from "./types";

export type CheckedProduct = Pick<PublicProduct, "id" | "category" | "photos" | "oldPrice">;

const heroesWithProduct: StoreDesign["hero"][] = ["product", "duo"];

export function checkHero(design: StoreDesign, products: Pick<CheckedProduct, "photos">[]): Issue[] {
  if (!heroesWithProduct.includes(design.hero) || products.some((product) => product.photos.length > 0)) {
    return [];
  }

  const message = `The ${design.hero} hero needs a product with a photo, and this shop has none. Choose another hero.`;
  return [{ code: "hero_needs_photo", path: "design.hero", message }];
}

export function checkGrid(design: StoreDesign, products: unknown[]): Issue[] {
  if (design.grid !== "rail" || products.length >= 4) {
    return [];
  }

  const message = `The rail grid needs at least 4 products; this shop has ${products.length}. Use even, lead or large.`;
  return [{ code: "grid_needs_products", path: "design.grid", message }];
}

export function checkSections(design: StoreDesign, products: CheckedProduct[]): Issue[] {
  const categories = new Set(products.map((product) => product.category).filter(Boolean));
  const ids = new Set(products.map((product) => product.id));

  return design.sections.flatMap((section, index) => {
    const path = `design.sections.${index}`;

    if (section.type === "categories" && categories.size < 2) {
      const message = "The categories section needs at least 2 product categories. Remove it.";
      return [{ code: "few_categories", path, message }];
    }

    if (section.type === "featured" && !ids.has(section.productId)) {
      const message = "No visible product has this id. Use a product id from the facts of get_design_guide.";
      return [{ code: "unknown_product", path: `${path}.productId`, message }];
    }

    return [];
  });
}

export function checkOwnWords(design: StoreDesign): Issue[] {
  const ownWords = design.sections.some(
    (section) => ["story", "banner", "statement", "ticker", "questions"].includes(section.type) || ("title" in section && section.title),
  );

  if (design.sections.length < 4 || ownWords) {
    return [];
  }

  const message = "Four or more sections and not one word from the seller. Add a story, statement or questions in their words, give sections their own titles, or use fewer sections.";
  return [{ code: "no_own_words", path: "design.sections", message }];
}

export function checkHeadlineLength(headline: string): Issue[] {
  const message = "The headline is long for the first screen. Try 45 characters or fewer.";
  return headline.length > 45 ? [{ code: "long_headline", path: "headline", message }] : [];
}

// Every hero but the product one shows the cover, and without one a sample photo of the niche.
export function checkCover(design: StoreDesign, coverUrl: string | null): Issue[] {
  if (coverUrl || design.hero === "product") {
    return [];
  }

  const message = "There is no cover photo of the shop's own, so the first screen shows a sample photo. Ask the seller for a large real photo and send it as cover_url.";
  return [{ code: "sample_cover", path: "cover_url", message }];
}
