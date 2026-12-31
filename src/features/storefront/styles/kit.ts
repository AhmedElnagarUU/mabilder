// What the header and banner parts receive. Logic is shared; only the look differs.
import type { PublicStore } from "../../stores/types";

export type HeaderProps = { store: PublicStore; base?: string };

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
