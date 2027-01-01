// Pictures of real store pages, one for each ready look, with photos close to what the seller sells.
// scripts/make-look-pictures.ts makes them. Run it again after a change to a ready look.
import { stylesFor, type StoreCategory } from "./niches";
import { retiredStyles, type StoreLocale, type StoreStyle } from "./types";

export const pictureFamilies = {
  clothes: ["fashion", "modest", "menswear", "streetwear", "shoes", "bags", "uniforms"],
  accessories: ["jewelry", "watches", "eyewear"],
  care: ["beauty", "makeup", "perfume", "hair", "wellness"],
  living: ["home", "furniture", "kitchen", "bedding", "candles", "plants", "art", "cleaning"],
  food: ["grocery", "natural", "sweets", "cakes", "coffee"],
  tech: ["electronics", "phones", "gaming", "cars", "tools"],
  kids: ["kidswear", "toys", "baby", "party"],
  gifts: ["flowers", "books", "stationery", "handmade", "gifts", "islamic"],
  active: ["sports", "travel", "pets", "other"],
} as const satisfies Record<string, readonly StoreCategory[]>;

export type PictureFamily = keyof typeof pictureFamilies;

const familyNames = Object.keys(pictureFamilies) as PictureFamily[];

function suits(family: PictureFamily, style: StoreStyle): boolean {
  // A store that still has a retired look sees it with clothes.
  return retiredStyles.includes(style) ? family === "clothes" : pictureFamilies[family].some((category) => stylesFor(category).includes(style));
}

export function stylesOfFamily(family: PictureFamily, styles: readonly StoreStyle[]): StoreStyle[] {
  return styles.filter((style) => suits(family, style));
}

export function picturePath(family: PictureFamily, style: StoreStyle, locale: StoreLocale): string {
  return `/looks/${family}-${style}-${locale}.webp`;
}

// A look that does not suit the category is shown with the goods it does suit.
export function lookPicture(category: StoreCategory, style: StoreStyle, locale: StoreLocale): string {
  const own = familyNames.find((family) => pictureFamilies[family].some((item) => item === category));
  const family = [own, ...familyNames].find((name) => name !== undefined && suits(name, style)) ?? "clothes";

  return picturePath(family, style, locale);
}
