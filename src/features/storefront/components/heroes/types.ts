import type { PublicProduct } from "../../../products/types";
import type { PublicStore } from "../../../stores/types";

export type HeroProps = {
  store: PublicStore;
  products: PublicProduct[];
  headline: string;
  tagline: string;
  action: string;
  base?: string;
};
