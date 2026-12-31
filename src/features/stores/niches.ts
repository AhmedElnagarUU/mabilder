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
  fashion: ["atelier", "linen", "studio", "noir"],
  modest: ["linen", "atelier", "oud", "pearl"],
  menswear: ["studio", "nordic", "oud", "circuit"],
  streetwear: ["pulse", "studio", "circuit", "pop"],
  kidswear: ["pop", "paws", "bloom", "circuit"],
  shoes: ["studio", "pulse", "circuit", "linen"],
  bags: ["hearth", "noir", "linen", "market"],
  jewelry: ["pearl", "noir", "bloom", "blush"],
  watches: ["noir", "studio", "circuit", "linen"],
  beauty: ["glow", "botanica", "noir", "pearl"],
  makeup: ["blush", "oud", "bloom", "atelier"],
  perfume: ["oud", "noir", "pearl", "glow"],
  hair: ["glow", "botanica", "atelier", "studio"],
  home: ["nordic", "botanica", "hearth", "studio"],
  furniture: ["hearth", "nordic", "botanica", "studio"],
  kitchen: ["nordic", "cocoa", "market", "hearth"],
  bedding: ["linen", "noir", "pearl", "glow"],
  candles: ["noir", "hearth", "glow", "botanica"],
  plants: ["botanica", "market", "nordic", "bloom"],
  grocery: ["market", "botanica", "roast", "pulse"],
  natural: ["roast", "botanica", "market", "hearth"],
  sweets: ["cocoa", "blush", "roast", "noir"],
  cakes: ["bloom", "cocoa", "blush", "noir"],
  coffee: ["roast", "cocoa", "noir", "hearth"],
  electronics: ["circuit", "pulse", "studio", "paws"],
  phones: ["circuit", "pulse", "studio", "market"],
  toys: ["pop", "paws", "bloom", "circuit"],
  baby: ["glow", "pop", "linen", "bloom"],
  sports: ["pulse", "studio", "circuit", "paws"],
  pets: ["paws", "pop", "bloom", "nordic"],
  flowers: ["bloom", "botanica", "blush", "noir"],
  books: ["paper", "noir", "hearth", "roast"],
  stationery: ["paper", "pop", "circuit", "bloom"],
  handmade: ["hearth", "roast", "botanica", "nordic"],
  gifts: ["bloom", "oud", "blush", "hearth"],
  cars: ["pulse", "circuit", "studio", "oud"],
  eyewear: ["nordic", "studio", "circuit", "oud"],
  uniforms: ["paper", "studio", "pulse", "market"],
  wellness: ["botanica", "glow", "nordic", "hearth"],
  art: ["studio", "pearl", "noir", "paper"],
  cleaning: ["paws", "pulse", "market", "circuit"],
  party: ["bloom", "pop", "pearl", "cocoa"],
  islamic: ["oud", "linen", "pearl", "noir"],
  gaming: ["pulse", "circuit", "studio", "pop"],
  travel: ["botanica", "roast", "pulse", "hearth"],
  tools: ["roast", "pulse", "circuit", "paws"],
  other: ["nordic", "circuit", "market", "oud"],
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
