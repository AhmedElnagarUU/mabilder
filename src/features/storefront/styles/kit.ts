// What a store style provides. Logic is shared; only the look differs.
import type { ReactNode } from "react";
import type { ProductCardProps } from "../components/card-parts";
import type { PublicStore } from "../../stores/types";

export type HeaderProps = { store: PublicStore };

export type BannerProps = {
  store: PublicStore;
  headline: string;
  tagline: string;
  action: string;
  // A true short fact (cash on delivery) a style may show as decoration.
  note: string;
  // The delivery fee, or that delivery is free.
  delivery: string;
};

export type StyleKit = {
  fontClass: string;
  Header: (props: HeaderProps) => ReactNode;
  Banner: (props: BannerProps) => ReactNode;
  ProductCard: (props: ProductCardProps) => Promise<ReactNode>;
  gridClass: string;
};
