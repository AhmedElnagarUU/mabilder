import type { ComponentType } from "react";
import type { PageTemplate, PublicPage } from "../../types";
import type { SectionOf } from "../sections";
import { BeautyHero, GadgetHero, HomeKitchenHero, QuickOfferHero, StoryHero } from "./heroes";
import { FashionHero } from "./fashion-hero";

export type HeroProps = { page: PublicPage; hero: SectionOf<"hero"> };

const heroes: Record<PageTemplate, ComponentType<HeroProps>> = {
  "quick-offer": QuickOfferHero,
  beauty: BeautyHero,
  gadget: GadgetHero,
  fashion: FashionHero,
  "home-kitchen": HomeKitchenHero,
  story: StoryHero,
};

export function Hero(props: HeroProps) {
  const Chosen = heroes[props.page.template];
  return <Chosen {...props} />;
}
