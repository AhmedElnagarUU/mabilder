// How much room words need, so that very large type never runs out of the page.
import type { CSSProperties } from "react";

const WIDE_LETTERS = /[mwصضسش]/giu;

// About how many normal letters a text is wide: a wide one counts for almost two.
export function letterCount(text: string): number {
  return Math.max(4, Array.from(text).length + 0.7 * (text.match(WIDE_LETTERS)?.length ?? 0));
}

// --word keeps the longest word inside the page, --long makes a long headline calmer.
export function headlineSize(headline: string): CSSProperties {
  const length = Array.from(headline).length;
  const long = length <= 20 ? 1 : length <= 32 ? 0.84 : length <= 50 ? 0.68 : 0.54;

  return { "--word": Math.max(...headline.split(/\s+/).map(letterCount)), "--long": long } as CSSProperties;
}
