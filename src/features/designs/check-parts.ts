// Do the chosen parts fit this shop's products and photos.
import type { PublicProduct } from "../products/types";
import type { StoreDesign } from "../stores/design";
import type { Issue } from "./types";

export type CheckedProduct = Pick<PublicProduct, "id" | "category" | "photos" | "oldPrice">;

const heroesWithCover = ["cinema", "split", "frame"];

export function checkHero(design: StoreDesign, coverUrl: string | null, products: CheckedProduct[]): Issue[] {
  const problem = (message: string) => [{ code: "hero_needs_photo", path: "design.hero", message }];
  const photographed = products.filter((product) => product.photos.length > 0).length;

  if (heroesWithCover.includes(design.hero) && !coverUrl) {
    return problem(`The ${design.hero} hero needs a cover photo. Ask the seller for one and send it as cover_url, or choose a hero that works without (editorial, blocks, poster, index).`);
  }

  if (design.hero === "collage" && photographed < 3) {
    return problem(`The collage hero needs 3 products with photos; this shop has ${photographed}. Choose another hero.`);
  }

  if (design.hero === "product" && photographed < 1) {
    return problem("The product hero needs a product with a photo. Choose another hero.");
  }

  return [];
}

export function checkGrid(design: StoreDesign, products: CheckedProduct[]): Issue[] {
  if (!["mosaic", "rail"].includes(design.grid) || products.length >= 4) {
    return [];
  }

  const message = `The ${design.grid} grid needs at least 4 products; this shop has ${products.length}. Use even, spotlight, staggered, color-blocks or catalog.`;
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
    (section) => ["story", "statement", "ticker", "questions"].includes(section.type) || ("title" in section && section.title),
  );

  if (design.sections.length < 4 || ownWords) {
    return [];
  }

  const message = "Four or more sections and not one word from the seller. Add a story, statement or questions in their words, give sections their own titles, or use fewer sections.";
  return [{ code: "no_own_words", path: "design.sections", message }];
}

export function checkLoudness(design: StoreDesign): Issue[] {
  const effects = [
    design.texture !== "none",
    design.photoShape !== "plain",
    design.lines === "bold",
    design.corners === "round",
    design.cards === "sticker" || design.cards === "tag",
  ].filter(Boolean).length;

  if (effects < 3) {
    return [];
  }

  const message = `Loud: ${effects} of texture, photo shape, bold lines, round corners and sticker or tag cards at once. Keep the ones the idea needs.`;
  return [{ code: "loud", path: "design", message }];
}

export function checkHeadlineLength(headline: string): Issue[] {
  const message = "The headline is long for huge type. Try 45 characters or fewer.";
  return headline.length > 45 ? [{ code: "long_headline", path: "headline", message }] : [];
}

export function checkOwnPhotos(design: StoreDesign, coverUrl: string | null): Issue[] {
  const hasPhoto = design.sections.some(
    (section) => section.type === "gallery" || (section.type === "story" && section.photoUrl),
  );

  if (coverUrl || hasPhoto) {
    return [];
  }

  const message = "The page has no photo besides the products. Ask the seller for a photo of the place, the work or the materials.";
  return [{ code: "only_product_photos", path: "cover_url", message }];
}
