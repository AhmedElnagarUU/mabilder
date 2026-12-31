// The quality rules a design must pass before the seller sees it. Pure: everything comes in as arguments.
import type { DesignChoices, StoreDesign } from "../stores/design";
import { resolveLook } from "../storefront/look";
import { storeStyles } from "../stores/types";
import { checkInk, checkMachineLook, checkTwoColors, checkVisibleColors } from "./check-colors";
import { checkOtherStores } from "./check-others";
import {
  checkGrid, checkHeadlineLength, checkHero, checkLoudness, checkOwnPhotos, checkOwnWords, checkSections,
  type CheckedProduct,
} from "./check-parts";
import { checkClaims, checkDiscounts, checkShouting, checkWornPhrases, pageTexts } from "./check-texts";
import type { Issue } from "./types";

export type CheckInput = {
  design: StoreDesign;
  headline: string;
  tagline: string;
  coverUrl: string | null;
  products: CheckedProduct[];
  otherDesigns: DesignChoices[];
};

// A ready style in other colours is not a new design.
function checkRecolouredStyle(design: StoreDesign): Issue[] {
  const copied = storeStyles.find((style) => {
    const ready = resolveLook({ style });
    return (["fonts", "hero", "cards", "grid", "corners"] as const).every((name) => ready[name] === design[name]);
  });

  if (!copied) {
    return [];
  }

  const message = `This is the ready style "${copied}" with other colours. Change the hero, the grid or the cards to fit this shop.`;
  return [{ code: "generic_look", path: "design", message }];
}

export function checkDesign(input: CheckInput): { mustFix: Issue[]; warnings: Issue[] } {
  const { design, headline, tagline, coverUrl, products, otherDesigns } = input;
  const texts = pageTexts(design, headline, tagline);
  const hasDiscount = products.some((product) => product.oldPrice !== null);

  return {
    mustFix: [
      ...checkInk(design.palette),
      ...checkVisibleColors(design.palette),
      ...checkTwoColors(design.palette),
      ...checkMachineLook(design),
      ...checkRecolouredStyle(design),
      ...checkHero(design, coverUrl, products),
      ...checkGrid(design, products),
      ...checkSections(design, products),
      ...checkOwnWords(design),
      ...checkWornPhrases(texts),
      ...checkClaims(texts),
      ...(hasDiscount ? [] : checkDiscounts(texts)),
      ...checkShouting(texts),
      ...checkOtherStores(design, otherDesigns),
    ],
    warnings: [...checkLoudness(design), ...checkHeadlineLength(headline), ...checkOwnPhotos(design, coverUrl)],
  };
}
