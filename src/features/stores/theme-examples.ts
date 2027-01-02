// What the example store of each ready look sells. Every look has its own business, so no two show the same photos.
import type { StoreCategory } from "./niches";
import type { StoreStyle } from "./types";

// Example products with a photo of their own, and the group they stand in.
export const extraGoods = {
  goldBracelet: "bracelets",
  roseBracelet: "bracelets",
  blueEarrings: "earrings",
  pinkRing: "rings",
  blackSunglasses: "sunglasses",
  roundGlasses: "frames",
  drill: "powerTools",
  headphones: "sound",
} as const;

export type ExtraGood = keyof typeof extraGoods;
// A product shows the sample photo of its niche.
export type NicheGood = Exclude<StoreCategory, "other" | "islamic" | "pets">;
export type Good = NicheGood | ExtraGood;
export type ThemeExample = { category: StoreCategory; goods: Good[] };

const examples = {
  atelier: { category: "fashion", goods: ["fashion", "modest", "bags", "jewelry", "shoes"] },
  studio: { category: "shoes", goods: ["shoes", "streetwear", "menswear", "bags"] },
  noir: { category: "watches", goods: ["watches", "jewelry", "perfume", "eyewear", "bags"] },
  pearl: { category: "jewelry", goods: ["jewelry", "pinkRing", "blueEarrings", "roseBracelet", "goldBracelet"] },
  glow: { category: "beauty", goods: ["beauty", "hair", "makeup", "perfume", "wellness"] },
  blush: { category: "makeup", goods: ["makeup", "beauty", "perfume", "flowers"] },
  nordic: { category: "home", goods: ["home", "furniture", "bedding", "plants", "kitchen"] },
  market: { category: "grocery", goods: ["grocery", "natural", "sweets", "coffee", "kitchen"] },
  roast: { category: "coffee", goods: ["coffee", "sweets", "cakes", "natural"] },
  pulse: { category: "cars", goods: ["cars", "tools", "electronics", "sports"] },
  pop: { category: "toys", goods: ["toys", "kidswear", "baby", "stationery", "books"] },
  circuit: { category: "electronics", goods: ["headphones", "electronics", "phones", "gaming", "watches"] },
  hearth: { category: "handmade", goods: ["handmade", "candles", "art", "plants"] },
  solo: { category: "eyewear", goods: ["roundGlasses", "blackSunglasses", "eyewear", "watches"] },
  shelf: { category: "uniforms", goods: ["uniforms", "menswear", "kidswear", "stationery", "shoes"] },
  window: { category: "wellness", goods: ["wellness", "natural", "beauty", "plants"] },
  gallery: { category: "art", goods: ["art", "handmade", "books", "home", "plants"] },
  fresh: { category: "cleaning", goods: ["cleaning", "kitchen", "home", "bedding"] },
  festive: { category: "party", goods: ["party", "flowers", "cakes", "gifts", "sweets"] },
  night: { category: "islamic", goods: ["candles", "books", "perfume", "gifts"] },
  poster: { category: "gaming", goods: ["gaming", "electronics", "phones", "streetwear", "stationery"] },
  trail: { category: "travel", goods: ["travel", "bags", "sports", "shoes"] },
  workshop: { category: "tools", goods: ["drill", "tools", "cars", "cleaning"] },
} as const satisfies Partial<Record<StoreStyle, { category: StoreCategory; goods: readonly Good[] }>>;

export type ExampleStyle = keyof typeof examples;

// undefined for a look that is no longer offered.
export function themeExample(style: StoreStyle): ThemeExample | undefined {
  const found = style in examples ? examples[style as ExampleStyle] : undefined;
  return found && { category: found.category, goods: [...found.goods] };
}

export function isExtraGood(good: Good): good is ExtraGood {
  return good in extraGoods;
}

export function extraPhoto(good: ExtraGood): string {
  return `/examples/${good}.webp`;
}
