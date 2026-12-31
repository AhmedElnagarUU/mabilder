// How a store shows its logo: can it be seen, what goes behind it, and the small icon in the browser.
import type { StoreDesign } from "../stores/design";
import type { StoreLogo } from "../stores/logo";
import type { PublicStore } from "../stores/types";
import { contrastRatio, readableTextColor } from "./colors";
import { designOf } from "./look";

const MIN_VISIBLE = 1.8;
// About what the darkened top of a cover photo looks like.
const PHOTO_TOP = "#4a4a4a";

export function isLogoFaint(logo: StoreLogo, { palette, header, hero }: Pick<StoreDesign, "palette" | "header" | "hero">): boolean {
  const { color, plate } = logo;

  if (!color || plate) {
    return false;
  }

  const behind = header === "overlay" && hero === "cover" ? [palette.background, PHOTO_TOP] : [palette.background];
  return behind.some((background) => contrastRatio(color, background) < MIN_VISIBLE);
}

export function plateColor(logo: StoreLogo): string {
  return logo.color && readableTextColor(logo.color) === "#000000" && contrastRatio(logo.color, "#ffffff") < 3 ? "#161616" : "#ffffff";
}

function letterIcon(name: string, { accent }: StoreDesign["palette"]): string {
  const letter = [...name.trim()][0].toUpperCase().replace(/[<>&]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${accent}"/><text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="38" font-weight="700" fill="${readableTextColor(accent)}">${letter}</text></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// A long logo cannot be read this small, so the first letter of the name stands in for it.
export function storeIcon(store: Pick<PublicStore, "logo" | "name" | "style" | "accent" | "design">): string | undefined {
  const { logo } = store;

  if (!logo) {
    return undefined;
  }

  const shape = logo.width / logo.height;
  return shape >= 0.6 && shape <= 1.6 ? logo.url : letterIcon(store.name, designOf(store).palette);
}
