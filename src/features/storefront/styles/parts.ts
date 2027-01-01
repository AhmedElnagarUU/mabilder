// The first screens a design can choose, by their name in the design.
import type { ReactNode } from "react";
import type { StoreDesign } from "../../stores/design";
import { bigProductHero } from "../components/heroes/big-product";
import { CardHero } from "../components/heroes/card";
import { CoverHero } from "../components/heroes/cover";
import { DuoHero } from "../components/heroes/duo";
import { EditorialHero } from "../components/heroes/editorial";
import { photoHero } from "../components/heroes/photo-hero";
import { ProductHero } from "../components/heroes/product";
import { SplitHero } from "../components/heroes/split";
import type { HeroProps } from "../components/heroes/types";
import { WordmarkHero } from "../components/heroes/wordmark";
import { WordsHero } from "../components/heroes/words";

export const heroParts: Record<StoreDesign["hero"], (props: HeroProps) => ReactNode> = {
  cover: CoverHero,
  split: SplitHero,
  card: CardHero,
  editorial: EditorialHero,
  duo: DuoHero,
  wordmark: WordmarkHero,
  product: ProductHero,
  alone: bigProductHero("alone"),
  sheet: bigProductHero("sheet"),
  shelf: photoHero("shelf"),
  window: photoHero("window"),
  melt: photoHero("melt"),
  hang: photoHero("hang"),
  fade: photoHero("fade"),
  poster: photoHero("poster"),
  inset: photoHero("inset"),
  words: WordsHero,
};
