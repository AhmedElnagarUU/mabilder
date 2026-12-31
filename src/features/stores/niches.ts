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
  fashion: ["atelier", "linen", "studio", "bloom"],
  modest: ["linen", "pearl", "atelier", "oud"],
  menswear: ["studio", "nordic", "atelier", "roast"],
  streetwear: ["pulse", "studio", "roast", "circuit"],
  kidswear: ["pop", "market", "blush", "paws"],
  shoes: ["studio", "nordic", "pulse", "atelier"],
  bags: ["hearth", "atelier", "linen", "noir"],
  jewelry: ["pearl", "noir", "atelier", "bloom"],
  watches: ["noir", "nordic", "studio", "circuit"],
  beauty: ["glow", "botanica", "pearl", "blush"],
  makeup: ["blush", "glow", "bloom", "atelier"],
  perfume: ["oud", "noir", "pearl", "glow"],
  hair: ["glow", "blush", "botanica", "studio"],
  home: ["nordic", "hearth", "linen", "botanica"],
  furniture: ["hearth", "nordic", "studio", "botanica"],
  kitchen: ["nordic", "hearth", "market", "roast"],
  bedding: ["linen", "nordic", "hearth", "pearl"],
  candles: ["noir", "glow", "linen", "hearth"],
  plants: ["botanica", "market", "nordic", "bloom"],
  grocery: ["market", "botanica", "roast", "paws"],
  natural: ["roast", "botanica", "market", "cocoa"],
  sweets: ["cocoa", "blush", "roast", "bloom"],
  cakes: ["bloom", "cocoa", "blush", "glow"],
  coffee: ["roast", "cocoa", "noir", "nordic"],
  electronics: ["circuit", "studio", "nordic", "pulse"],
  phones: ["circuit", "pulse", "studio", "paws"],
  toys: ["pop", "paws", "market", "blush"],
  baby: ["glow", "pop", "linen", "paws"],
  sports: ["pulse", "studio", "circuit", "paws"],
  pets: ["paws", "pop", "market", "botanica"],
  flowers: ["bloom", "botanica", "blush", "pearl"],
  books: ["paper", "nordic", "roast", "linen"],
  stationery: ["paper", "pop", "nordic", "circuit"],
  handmade: ["hearth", "roast", "paper", "botanica"],
  gifts: ["bloom", "blush", "oud", "paper"],
  cars: ["pulse", "circuit", "noir", "studio"],
  eyewear: ["nordic", "studio", "atelier", "circuit"],
  uniforms: ["paper", "nordic", "studio", "market"],
  wellness: ["botanica", "glow", "market", "nordic"],
  art: ["studio", "pearl", "hearth", "paper"],
  cleaning: ["paws", "market", "nordic", "circuit"],
  party: ["bloom", "pearl", "pop", "blush"],
  islamic: ["oud", "linen", "pearl", "botanica"],
  gaming: ["pulse", "circuit", "studio", "pop"],
  travel: ["botanica", "roast", "nordic", "pulse"],
  tools: ["roast", "pulse", "circuit", "studio"],
  other: ["nordic", "atelier", "market", "circuit"],
};

export function stylesFor(category: StoreCategory): [StoreStyle, ...StoreStyle[]] {
  return suitedStyles[category];
}

// Shown until the seller adds a photo of their own.
export function nichePhoto(category: StoreCategory): string {
  return `/niches/${category}.webp`;
}

export function nicheThumb(category: StoreCategory): string {
  return `/niches/small/${category}.webp`;
}
