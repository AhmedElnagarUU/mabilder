"use client";

import type { PublicProduct } from "@/features/products/types";
import {
  designCards, designCategories, designCorners, designGrids, designHeaders, designHeroes, designPhotoFits,
  designPhotoRatios, designSpacings, type StoreDesign,
} from "@/features/stores/design";
import { checkGrid, checkHero } from "../../check-parts";
import { Choices } from "./choices";
import type { SetDesign } from "./types";

type Props = { design: StoreDesign; products: PublicProduct[]; set: SetDesign };

export function LayoutTab({ design, products, set }: Props) {
  // A choice this store has no products or photos for is not offered.
  const heroes = designHeroes.filter((hero) => checkHero({ ...design, hero }, products).length === 0);
  const grids = designGrids.filter((grid) => checkGrid({ ...design, grid }, products).length === 0);
  const catalog = design.sections.findIndex((section) => section.type === "products") + 1;
  const categories = design.sections.findIndex((section) => section.type === "categories") + 1;

  return (
    <>
      <Choices name="hero" options={heroes} value={design.hero} onChange={(hero) => set({ hero }, 0)} />
      <Choices name="header" options={designHeaders} value={design.header} onChange={(header) => set({ header }, 0)} />
      <Choices name="cards" options={designCards} value={design.cards} onChange={(cards) => set({ cards }, catalog)} />
      <Choices name="grid" options={grids} value={design.grid} onChange={(grid) => set({ grid }, catalog)} />
      <Choices name="photoRatio" options={designPhotoRatios} value={design.photoRatio} onChange={(photoRatio) => set({ photoRatio }, catalog)} />
      <Choices name="photoFit" options={designPhotoFits} value={design.photoFit} onChange={(photoFit) => set({ photoFit }, catalog)} />
      {categories > 0 ? (
        <Choices name="categories" options={designCategories} value={design.categories} onChange={(shape) => set({ categories: shape }, categories)} />
      ) : null}
      <Choices name="corners" options={designCorners} value={design.corners} onChange={(corners) => set({ corners })} />
      <Choices name="spacing" options={designSpacings} value={design.spacing} onChange={(spacing) => set({ spacing })} />
    </>
  );
}
