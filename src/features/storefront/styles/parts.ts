// Every part a design can choose, by its name in the design.
import type { ReactNode } from "react";
import type { ProductCardProps } from "../components/card-parts";
import { OverlayCard } from "../components/cards/overlay";
import { PlainCard } from "../components/cards/plain";
import { TagCard } from "../components/cards/tag";
import { BarHeader } from "../components/headers/bar";
import { MastheadHeader } from "../components/headers/masthead";
import { CollageHero } from "../components/heroes/collage";
import { FrameHero } from "../components/heroes/frame";
import { IndexHero } from "../components/heroes/index-list";
import { PosterHero } from "../components/heroes/poster";
import { ProductHero } from "../components/heroes/product";
import { SplitHero } from "../components/heroes/split";
import type { HeroProps } from "../components/heroes/types";
import type { Look } from "../look";
import * as atelier from "./atelier";
import type { HeaderProps } from "./kit";
import * as noir from "./noir";
import * as pop from "./pop";

export const headerParts: Record<Look["header"], (props: HeaderProps) => ReactNode> = {
  line: atelier.Header,
  pill: pop.Header,
  centered: noir.Header,
  masthead: MastheadHeader,
  bar: BarHeader,
};

export const heroParts: Record<Look["hero"], (props: HeroProps) => ReactNode> = {
  editorial: atelier.Banner,
  blocks: pop.Banner,
  cinema: noir.Banner,
  poster: PosterHero,
  split: SplitHero,
  frame: FrameHero,
  collage: CollageHero,
  product: ProductHero,
  index: IndexHero,
};

export const cardPartsByName: Record<Look["cards"], (props: ProductCardProps) => Promise<ReactNode>> = {
  caption: atelier.ProductCard,
  sticker: pop.ProductCard,
  boxed: noir.ProductCard,
  overlay: OverlayCard,
  plain: PlainCard,
  tag: TagCard,
};

export const gridClasses: Record<Look["grid"], string> = {
  staggered: "s-grid s-grid-atelier",
  "color-blocks": "s-grid s-grid-pop",
  spotlight: "s-grid s-grid-noir",
  even: "s-grid s-grid-even",
  rail: "s-grid s-grid-rail",
  mosaic: "s-grid s-grid-mosaic",
  catalog: "s-grid s-grid-catalog",
};
