// The three ready looks that fit a store best: its niche, its photos and how many products it has. Only a suggestion.
import type { StoreDesign } from "./design";
import { nicheGroups, stylesFor, type StoreCategory } from "./niches";
import { readyDesigns } from "./ready-designs";
import { offeredStyles, type StoreStyle } from "./types";

// plain: the background is one calm colour. null: nobody could look.
export type PhotoFacts = { width: number; height: number; plain: boolean | null };

export type StoreFacts = {
  // null: the store has no main photo and shows the sample one. "unknown": it has one that could not be measured.
  cover: PhotoFacts | "unknown" | null;
  // The first product that can be bought.
  productPhoto: PhotoFacts | null;
  productCount: number;
};

export const bestReasons = ["photo", "plainPhoto", "smallPhoto", "samplePhoto", "product", "products"] as const;
export type BestReason = (typeof bestReasons)[number];
export type BestStyle = { style: StoreStyle; reason: BestReason };

type Hero = StoreDesign["hero"];
type Fit = { points: number; reason: BestReason };

const BEST = 3;
// Under this a photo is soft across a phone, which draws up to three pixels for each one.
const MIN_COVER_SIDE = 1000;
const MIN_PRODUCT_SIDE = 700;
const FEW_PRODUCTS = 3;
const MANY_PRODUCTS = 12;

const productHeroes: Hero[] = ["product", "alone", "sheet"];
// The photo stands inside the page here, so a small one is stretched less.
const calmHeroes: Hero[] = ["card", "editorial", "wordmark"];
const fullGrids: StoreDesign["grid"][] = ["list", "rows", "tiles", "ruled"];

// The looks for what the store sells, and the rest.
export function groupStyles(category: StoreCategory): { fitting: StoreStyle[]; others: StoreStyle[] } {
  const fitting: StoreStyle[] = stylesFor(category);
  return { fitting, others: offeredStyles.filter((style) => !fitting.includes(style)) };
}

const longSide = (photo: PhotoFacts) => Math.max(photo.width, photo.height);

export function isSmallCover(cover: StoreFacts["cover"]): boolean {
  return cover !== null && cover !== "unknown" && longSide(cover) < MIN_COVER_SIDE;
}

function productFit({ productPhoto, productCount }: StoreFacts): Fit | null {
  if (!productPhoto || productPhoto.plain === false || longSide(productPhoto) < MIN_PRODUCT_SIDE) {
    return null;
  }

  return { points: (productPhoto.plain ? 3 : 1) + (productCount <= FEW_PRODUCTS ? 1 : 0), reason: "product" };
}

function photoFit(hero: Hero, cover: StoreFacts["cover"]): Fit | null {
  if (isSmallCover(cover)) {
    return calmHeroes.includes(hero) ? { points: 1, reason: "smallPhoto" } : null;
  }

  const plain = cover !== null && cover !== "unknown" ? cover.plain : null;

  // The photo runs into the colour of the page, which only looks right from a plain background.
  if (hero === "melt") {
    return plain ? { points: 3, reason: "plainPhoto" } : null;
  }

  if (cover === null) {
    return { points: 1, reason: "samplePhoto" };
  }

  return { points: plain || calmHeroes.includes(hero) ? 2 : 3, reason: "photo" };
}

// null: this first screen would not look right with what the store has.
function fitOf(hero: Hero, facts: StoreFacts): Fit | null {
  if (productHeroes.includes(hero)) {
    return productFit(facts);
  }

  if (hero === "words") {
    const points = facts.cover === null || isSmallCover(facts.cover) ? 3 : 1;
    return facts.productCount >= FEW_PRODUCTS ? { points, reason: "products" } : null;
  }

  return photoFit(hero, facts.cover);
}

function nichePoints(style: StoreStyle, category: StoreCategory): number {
  if (stylesFor(category).includes(style)) {
    return 2;
  }

  const neighbours = Object.values(nicheGroups).find((group) => (group as readonly StoreCategory[]).includes(category)) ?? [];
  return neighbours.some((other) => stylesFor(other).includes(style)) ? 1 : 0;
}

// Empty while the store has nothing to choose by.
export function bestStyles(category: StoreCategory, facts: StoreFacts): BestStyle[] {
  if (facts.cover === null && facts.productCount === 0) {
    return [];
  }

  // The first looks of the niche win when two fit equally well.
  const candidates = [...new Set([...stylesFor(category), ...offeredStyles])];

  return candidates
    .flatMap((style) => {
      const { hero, grid } = readyDesigns[style].design;
      const fit = fitOf(hero, facts);
      const roomy = facts.productCount >= MANY_PRODUCTS && fullGrids.includes(grid) ? 1 : 0;

      return fit ? [{ style, reason: fit.reason, points: fit.points * 2 + nichePoints(style, category) * 2 + roomy }] : [];
    })
    .sort((first, second) => second.points - first.points)
    .slice(0, BEST)
    .map(({ style, reason }) => ({ style, reason }));
}
