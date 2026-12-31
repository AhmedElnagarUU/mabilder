import type { PublicProduct } from "../../../products/types";
import type { BannerProps } from "../../styles/kit";

export type HeroProps = BannerProps & { products: PublicProduct[]; base?: string };
