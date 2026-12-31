// How many letters a huge line has to fit: its longest word, or a quarter of all of it.
import type { CSSProperties } from "react";

export function fitText(text: string): CSSProperties {
  const longest = Math.max(...text.split(/\s+/).map((word) => Array.from(word).length));
  const chars = Math.max(5, longest, Math.ceil(Array.from(text).length / 4));

  return { "--chars": chars } as CSSProperties;
}
