// The quality rules a design must pass before the seller sees it. Pure: everything comes in as arguments.
import type { DesignChoices, StoreDesign } from "../stores/design";
import { readyDesigns } from "../stores/ready-designs";
import { storeStyles } from "../stores/types";
import { checkInk, checkMachineLook, checkTwoColors, checkVisibleColors } from "./check-colors";
import { checkOtherStores } from "./check-others";
import {
  checkCover, checkGrid, checkHeadlineLength, checkHero, checkOwnWords, checkRetiredHero, checkSections,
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

// The parts that show on every page. A ready style in other colours is not a new design.
const lookParts = ["fonts", "header", "hero", "cards", "grid", "photoRatio", "corners"] as const;

function checkRecolouredStyle(design: StoreDesign): Issue[] {
  const copied = storeStyles.find((style) => lookParts.every((name) => readyDesigns[style].design[name] === design[name]));

  if (!copied) {
    return [];
  }

  const message = `This is the ready style "${copied}" with other colours. Change the header, the hero, the cards or the type to fit this shop.`;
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
      ...checkHero(design, products),
      ...checkRetiredHero(design),
      ...checkGrid(design, products),
      ...checkSections(design, products),
      ...checkOwnWords(design),
      ...checkWornPhrases(texts),
      ...checkClaims(texts),
      ...(hasDiscount ? [] : checkDiscounts(texts)),
      ...checkShouting(texts),
      ...checkOtherStores(design, otherDesigns),
    ],
    warnings: [...checkHeadlineLength(headline), ...checkCover(design, coverUrl)],
  };
}
