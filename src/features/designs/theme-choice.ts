// The ready looks as the Themes page shows them: their group and the address of their preview.
import { themesPath } from "../shop/store-path";
import { readyDesigns } from "../stores/ready-designs";
import { offeredStyles, storeLocales, type StoreLocale, type StoreStyle } from "../stores/types";
import { toHsl } from "./color-traits";

export const themeTones = ["light", "dark", "colourful"] as const;
export type ThemeTone = (typeof themeTones)[number];
export const themeFilters = ["all", ...themeTones] as const;
export type ThemeFilter = (typeof themeFilters)[number];
// now: what the store shows its customers.
export type ThemeChoice = StoreStyle | "now";

export function findTheme(value: string): StoreStyle | undefined {
  return offeredStyles.find((style) => style === value);
}

// The page that shows one theme on the whole screen.
export function themeReviewPath(style: StoreStyle): string {
  return `${themesPath}/${style}`;
}

// The Themes page, telling that this theme is now used. beforeId: the earlier look to go back to.
export function themeUsedPath(style: StoreStyle, beforeId: string | null): string {
  return `${themesPath}?${new URLSearchParams({ used: style, ...(beforeId ? { before: beforeId } : {}) })}`;
}

// style is null after going back to an earlier look.
export type Applied = { style: StoreStyle | null; beforeId: string | null };

export function readThemeUsed({ used, before }: Record<string, string | string[] | undefined>): Applied | null {
  const style = typeof used === "string" ? findTheme(used) : undefined;
  return style ? { style, beforeId: typeof before === "string" ? before : null } : null;
}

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
  const choice = findTheme(styleName);

  if (!choice || rest.length > 0) {
    return null;
  }

  if (localeName === undefined) {
    return { show: "own", choice };
  }

  const locale = storeLocales.find((item) => item === localeName);
  return locale ? { show: "example", choice, locale } : null;
}
