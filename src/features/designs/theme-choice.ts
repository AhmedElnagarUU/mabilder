// The ready looks as the Themes page shows them: their group, their order and the address of their preview.
import { bestStyles, type BestStyle, type StoreFacts } from "../stores/best-styles";
import { stylesFor, type StoreCategory } from "../stores/niches";
import { readyDesigns } from "../stores/ready-designs";
import { offeredStyles, type StoreStyle } from "../stores/types";
import { toHsl } from "./color-traits";

export const themeTones = ["light", "dark", "colourful"] as const;
export type ThemeTone = (typeof themeTones)[number];
export const themeFilters = ["best", "all", ...themeTones] as const;
export type ThemeFilter = (typeof themeFilters)[number];
// now: what the store shows its customers.
export type ThemeChoice = StoreStyle | "now";

const PREFIX = "theme.";
const PICTURE = ".picture";

// How far a colour is from grey, from 0 to 1. Saturation alone calls an off-white strong.
function strength(hex: string): number {
  const { saturation, lightness } = toHsl(hex);
  return saturation * (1 - Math.abs(2 * lightness - 1));
}

export function themeTone(style: StoreStyle): ThemeTone {
  const { background, accent } = readyDesigns[style].design.palette;

  if (toHsl(background).lightness < 0.4) {
    return "dark";
  }

  return strength(background) > 0.12 || strength(accent) > 0.5 ? "colourful" : "light";
}

// First the three that fit the photos and products, each with its reason, then the others for what the store sells.
export function bestThemes(category: StoreCategory, facts: StoreFacts): (Partial<BestStyle> & { style: StoreStyle })[] {
  const best = bestStyles(category, facts);
  const others = stylesFor(category).filter((style) => !best.some((found) => found.style === style));

  return [...best, ...others.map((style) => ({ style }))];
}

export function themePreviewPath(choice: ThemeChoice): string {
  return `/preview/${PREFIX}${choice}`;
}

// The same page made light for a small picture: a few products and no footer.
export function themePicturePath(choice: ThemeChoice): string {
  return `${themePreviewPath(choice)}${PICTURE}`;
}

// null for the token of a design, which never starts like this.
export function readThemeToken(token: string): { choice: ThemeChoice; picture: boolean } | null {
  if (!token.startsWith(PREFIX)) {
    return null;
  }

  const picture = token.endsWith(PICTURE);
  const name = token.slice(PREFIX.length, picture ? -PICTURE.length : undefined);
  const choice = name === "now" ? "now" : offeredStyles.find((style) => style === name);

  return choice ? { choice, picture } : null;
}
