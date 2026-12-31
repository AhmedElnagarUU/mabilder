// The first screens a design can choose, by their name in the design.
import type { ReactNode } from "react";
import type { StoreDesign } from "../../stores/design";
import { CardHero } from "../components/heroes/card";
import { CoverHero } from "../components/heroes/cover";
import { DuoHero } from "../components/heroes/duo";
import { EditorialHero } from "../components/heroes/editorial";
import { ProductHero } from "../components/heroes/product";
import { SplitHero } from "../components/heroes/split";
import type { HeroProps } from "../components/heroes/types";
import { WordmarkHero } from "../components/heroes/wordmark";

export const heroParts: Record<StoreDesign["hero"], (props: HeroProps) => ReactNode> = {
  cover: CoverHero,
  split: SplitHero,
  card: CardHero,
  editorial: EditorialHero,
  duo: DuoHero,
  wordmark: WordmarkHero,
  product: ProductHero,
};
