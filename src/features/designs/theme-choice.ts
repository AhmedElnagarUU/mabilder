// The ready looks as the Themes page shows them: their group and the address of their preview.
import { readyDesigns } from "../stores/ready-designs";
import { offeredStyles, storeLocales, type StoreLocale, type StoreStyle } from "../stores/types";
import { toHsl } from "./color-traits";

export const themeTones = ["light", "dark", "colourful"] as const;
export type ThemeTone = (typeof themeTones)[number];
export const themeFilters = ["all", ...themeTones] as const;
export type ThemeFilter = (typeof themeFilters)[number];
// now: what the store shows its customers.
export type ThemeChoice = StoreStyle | "now";

const PREFIX = "theme.";
const PICTURE = ".picture";
const EXAMPLE = ".example-";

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

// The theme on the seller's own store.
export function themePreviewPath(choice: ThemeChoice): string {
  return `/preview/${PREFIX}${choice}`;
}

// The store as it is now, made light for a small picture: a few products and no footer.
export const nowPicturePath = `${themePreviewPath("now")}${PICTURE}`;

// The theme with its own example photos and products.
export function themeExamplePath(style: StoreStyle, locale: StoreLocale): string {
  return `${themePreviewPath(style)}${EXAMPLE}${locale}`;
}

export type OpenedTheme =
  | { show: "own" | "picture"; choice: ThemeChoice }
  | { show: "example"; choice: StoreStyle; locale: StoreLocale };

// null for the token of a design, which never starts like this.
export function readThemeToken(token: string): OpenedTheme | null {
  if (!token.startsWith(PREFIX)) {
    return null;
  }

  const name = token.slice(PREFIX.length);

  if (name === "now" || name === `now${PICTURE}`) {
    return { show: name === "now" ? "own" : "picture", choice: "now" };
  }

  const [styleName, localeName, ...rest] = name.split(EXAMPLE);
  const choice = offeredStyles.find((style) => style === styleName);

  if (!choice || rest.length > 0) {
    return null;
  }

  if (localeName === undefined) {
    return { show: "own", choice };
  }

  const locale = storeLocales.find((item) => item === localeName);
  return locale ? { show: "example", choice, locale } : null;
}
