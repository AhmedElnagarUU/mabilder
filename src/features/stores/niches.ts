// What a store can sell. Each niche starts with its own photo, default texts and looks that suit it.
import type { StoreStyle } from "./types";

export const nicheGroups = {
  wear: ["fashion", "modest", "menswear", "streetwear", "kidswear", "shoes", "bags", "jewelry", "watches", "eyewear", "uniforms"],
  care: ["beauty", "makeup", "perfume", "hair", "wellness"],
  living: ["home", "furniture", "kitchen", "bedding", "candles", "plants", "art", "cleaning"],
  food: ["grocery", "natural", "sweets", "cakes", "coffee"],
  more: [
    "electronics", "phones", "toys", "baby", "sports", "pets", "flowers", "books", "stationery", "handmade", "gifts",
    "party", "islamic", "gaming", "travel", "tools", "cars", "other",
  ],
} as const;

export type NicheGroup = keyof typeof nicheGroups;
export type StoreCategory = (typeof nicheGroups)[NicheGroup][number];

export const storeCategories = Object.values(nicheGroups).flat() as [StoreCategory, ...StoreCategory[]];

// The first look is the one a new store starts with.
const suitedStyles: Record<StoreCategory, [StoreStyle, ...StoreStyle[]]> = {
  fashion: ["atelier", "window", "studio", "night"],
  modest: ["atelier", "festive", "night", "pearl"],
  menswear: ["studio", "nordic", "night", "shelf"],
  streetwear: ["poster", "studio", "pulse", "pop"],
  kidswear: ["pop", "festive", "shelf", "fresh"],
  shoes: ["studio", "poster", "solo", "trail"],
  bags: ["hearth", "solo", "noir", "trail"],
  jewelry: ["pearl", "noir", "night", "solo"],
  watches: ["noir", "solo", "studio", "night"],
  beauty: ["glow", "window", "noir", "pearl"],
  makeup: ["blush", "festive", "night", "solo"],
  perfume: ["night", "window", "noir", "pearl"],
  hair: ["glow", "window", "atelier", "gallery"],
  home: ["nordic", "window", "hearth", "gallery"],
  furniture: ["hearth", "nordic", "gallery", "trail"],
  kitchen: ["nordic", "solo", "market", "fresh"],
  bedding: ["window", "noir", "pearl", "glow"],
  candles: ["noir", "hearth", "window", "night"],
  plants: ["window", "market", "gallery", "trail"],
  grocery: ["market", "fresh", "shelf", "roast"],
  natural: ["roast", "window", "market", "gallery"],
  sweets: ["festive", "blush", "fresh", "noir"],
  cakes: ["festive", "blush", "fresh", "noir"],
  coffee: ["roast", "gallery", "noir", "hearth"],
  electronics: ["circuit", "poster", "solo", "studio"],
  phones: ["circuit", "poster", "solo", "workshop"],
  toys: ["pop", "festive", "fresh", "shelf"],
  baby: ["glow", "pop", "window", "shelf"],
  sports: ["poster", "pulse", "shelf", "trail"],
  pets: ["trail", "pop", "fresh", "nordic"],
  flowers: ["festive", "window", "blush", "gallery"],
  books: ["shelf", "gallery", "hearth", "noir"],
  stationery: ["shelf", "pop", "solo", "fresh"],
  handmade: ["hearth", "gallery", "roast", "trail"],
  gifts: ["festive", "night", "blush", "hearth"],
  cars: ["pulse", "workshop", "poster", "studio"],
  eyewear: ["solo", "studio", "fresh", "shelf"],
  uniforms: ["shelf", "workshop", "studio", "poster"],
  wellness: ["window", "glow", "fresh", "nordic"],
  art: ["gallery", "pearl", "shelf", "noir"],
  cleaning: ["fresh", "workshop", "market", "shelf"],
  party: ["festive", "pop", "fresh", "pearl"],
  islamic: ["night", "window", "hearth", "pearl"],
  gaming: ["poster", "circuit", "studio", "pop"],
  travel: ["trail", "roast", "poster", "shelf"],
  tools: ["workshop", "shelf", "poster", "roast"],
  other: ["nordic", "shelf", "market", "night"],
};

export function stylesFor(category: StoreCategory): [StoreStyle, ...StoreStyle[]] {
  return suitedStyles[category];
}

// Shown until the seller adds a photo of their own.
export function nichePhoto(category: StoreCategory): string {
  return `/niches/${category}.webp`;
}

// Only the sample photos this app has, so a design cannot point at any other path.
export function isNichePhoto(url: string): boolean {
  return storeCategories.some((category) => nichePhoto(category) === url);
}

export function nicheThumb(category: StoreCategory): string {
  return `/niches/small/${category}.webp`;
}
