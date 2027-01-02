// The picture of a ready look: its example store as a phone shows it.
// scripts/make-look-pictures.ts makes them. Run it again after a change to a ready look.
import type { StoreLocale, StoreStyle } from "./types";

export function lookPicture(style: StoreStyle, locale: StoreLocale): string {
  return `/looks/${style}-${locale}.webp`;
}
